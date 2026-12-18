import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { defineComponent, h, ref } from 'vue';
import { CreatableSelect } from '../src/components/creatable-select';
import type { ChoiceOption } from '../src/components/shared';
import type { SelectValue } from '../src/components/select';

enableAutoUnmount(afterEach);
afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});
beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
    x: 20,
    y: 100,
    top: 100,
    left: 20,
    right: 300,
    bottom: 140,
    width: 280,
    height: 40,
    toJSON: () => ({}),
  });
});
const controlled = (props: Record<string, unknown> = {}, initial: SelectValue = undefined) => {
  const value = ref<SelectValue>(initial);
  const settings = ref(props);
  const defaultCreate = (label: string) => ({ value: label, label });
  const wrapper = mount(
    defineComponent({
      setup: () => () =>
        h(CreatableSelect, {
          options: [
            { value: 'design', label: '设计' },
            { value: 'dev', label: '开发' },
            { value: 'locked', label: '禁用', disabled: true },
          ],
          create: defaultCreate,
          ...settings.value,
          modelValue: value.value,
          'onUpdate:modelValue': (next: SelectValue) => {
            value.value = next;
          },
        }),
    }),
    { attachTo: document.body },
  );
  const component = wrapper.findComponent(CreatableSelect);
  const setProps = async (next: Record<string, unknown>) => {
    if ('modelValue' in next) value.value = next.modelValue as SelectValue;
    settings.value = { ...settings.value, ...next };
    await flushPromises();
  };
  const input = component.get('input');
  const list = () =>
    Array.from(
      document.querySelectorAll<HTMLElement>('.au-creatable-select__panel [role="option"]'),
    );
  return { component, input, list, value, setProps, wrapper };
};
const open = async (input: ReturnType<typeof controlled>['input']) => {
  await input.trigger('click');
  await flushPromises();
};
const click = async (element: HTMLElement) => {
  element.click();
  await flushPromises();
};
const pendingCreate = () => {
  let resolve!: (option: ChoiceOption) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<ChoiceOption>((done, fail) => {
    resolve = done;
    reject = fail;
  });
  const create = vi.fn((_label: string, _context: { signal: AbortSignal }) => promise);
  return { create, resolve, reject };
};

describe('CreatableSelect', () => {
  it('filters names, selects existing options and hides create for normalized exact matches', async () => {
    const create = vi.fn();
    const { input, list, value } = controlled({ create });
    await open(input);
    await input.setValue('  设计  ');
    expect(list().map((item) => item.textContent)).toEqual(['设计']);
    await input.trigger('keydown', { key: 'Enter' });
    expect(value.value).toBe('design');
    expect(input.element.value).toBe('设计');
    expect(create).not.toHaveBeenCalled();
    await open(input);
    await input.setValue('禁用');
    await click(list()[0]);
    await input.trigger('keydown', { key: 'Enter' });
    expect(value.value).toBe('design');
  });

  it('creates a trimmed name, selects it, caches it and permits parent options to override its label', async () => {
    const create = vi.fn((label: string) => ({ value: 7, label }));
    const { component, input, list, value, setProps } = controlled({ create });
    await open(input);
    await input.setValue('  新分类  ');
    await click(list().find((item) => item.textContent === '创建“新分类”')!);
    expect(create.mock.calls[0][0]).toBe('新分类');
    expect(value.value).toBe(7);
    expect(component.emitted('created')).toEqual([[{ value: 7, label: '新分类' }]]);
    expect(component.emitted('change')).toEqual([[7]]);
    await open(input);
    await input.setValue('新分类');
    expect(list().map((item) => item.textContent)).toEqual(['新分类']);
    await setProps({ options: [{ value: 7, label: '服务端名称' }] });
    await input.trigger('keydown', { key: 'Escape' });
    await flushPromises();
    expect(input.element.value).toBe('服务端名称');
  });

  it('prevents repeat requests and retains failed input for retry', async () => {
    const operation = pendingCreate();
    const { component, input, list, value } = controlled(
      { create: operation.create, clearable: true },
      'design',
    );
    await open(input);
    await input.setValue('新分类');
    const createItem = list()[0];
    await click(createItem);
    expect(input.attributes('readonly')).toBeDefined();
    expect(component.get('[role="status"]').text()).toBe('正在创建…');
    await click(createItem);
    await input.trigger('keydown', { key: 'Enter' });
    expect(operation.create).toHaveBeenCalledTimes(1);
    expect(value.value).toBe('design');
    expect(component.get('button').attributes('disabled')).toBeDefined();
    operation.reject(new Error('服务暂不可用'));
    await flushPromises();
    expect(component.get('[role="alert"]').text()).toBe('服务暂不可用');
    expect(input.element.value).toBe('新分类');
    expect(component.emitted('created')).toBeUndefined();
    expect(component.emitted('create-error')).toHaveLength(1);
    operation.create.mockImplementationOnce(async (label) => ({ value: 'new', label }));
    await input.trigger('keydown', { key: 'Enter' });
    await flushPromises();
    expect(value.value).toBe('new');
    expect(component.find('[role="alert"]').exists()).toBe(false);
  });

  it('selects and removes multiple values and clears without discarding created options', async () => {
    const { component, input, list, value } = controlled({ multiple: true, clearable: true }, []);
    await open(input);
    await click(list()[0]);
    expect(value.value).toEqual(['design']);
    await input.setValue('新标签');
    await input.trigger('keydown', { key: 'Enter' });
    await flushPromises();
    expect(value.value).toEqual(['design', '新标签']);
    expect(input.attributes('aria-expanded')).toBe('true');
    await click(list().find((item) => item.textContent === '设计')!);
    expect(value.value).toEqual(['新标签']);
    await component.get('button').trigger('click');
    expect(value.value).toEqual([]);
    await open(input);
    await input.setValue('新标签');
    expect(list().map((item) => item.textContent)).toEqual(['新标签']);
  });

  it('uses active descendants, skips disabled options and guards IME input', async () => {
    const create = vi.fn((label: string) => ({ value: label, label }));
    const { input, list, value } = controlled({ create });
    await input.trigger('keydown', { key: 'ArrowUp' });
    await flushPromises();
    expect(input.attributes('aria-activedescendant')).toBe(list()[1].id);
    await input.trigger('keydown', { key: 'Enter' });
    await flushPromises();
    expect(value.value).toBe('dev');
    await open(input);
    await input.setValue('中文');
    await input.trigger('compositionstart');
    await input.trigger('keydown', { key: 'Enter', isComposing: true });
    expect(create).not.toHaveBeenCalled();
    await input.trigger('compositionend');
    await input.trigger('keydown', { key: 'ArrowDown' });
    await flushPromises();
    await input.trigger('keydown', { key: 'Enter' });
    await flushPromises();
    expect(create).toHaveBeenCalledOnce();
    expect(value.value).toBe('中文');
  });

  it.each(['disabled', 'modelValue', 'multiple', 'create', 'unmount'])(
    'ignores pending results when %s changes',
    async (state) => {
      const operation = pendingCreate();
      const { component, input, setProps, wrapper } = controlled({ create: operation.create });
      await open(input);
      await input.setValue('新值');
      await input.trigger('keydown', { key: 'Enter' });
      await flushPromises();
      const signal = operation.create.mock.calls[0][1].signal;
      if (state === 'unmount') wrapper.unmount();
      else
        await setProps({
          [state]:
            state === 'modelValue'
              ? 'external'
              : state === 'create'
                ? (label: string) => ({ value: label, label })
                : true,
        });
      expect(signal.aborted).toBe(true);
      operation.resolve({ value: 'old', label: '旧结果' });
      await flushPromises();
      expect(component.emitted('created')).toBeUndefined();
      expect(component.emitted('change')).toBeUndefined();
    },
  );

  it('continues creation after dismissal without moving focus away from another control', async () => {
    const operation = pendingCreate();
    const { input, value } = controlled({ create: operation.create });
    await open(input);
    await input.setValue('后台完成');
    await input.trigger('keydown', { key: 'Enter' });
    await flushPromises();
    const other = document.createElement('button');
    document.body.append(other);
    other.focus();
    await flushPromises();
    expect(input.attributes('aria-expanded')).toBe('false');
    operation.resolve({ value: 'done', label: '后台完成' });
    await flushPromises();
    expect(value.value).toBe('done');
    expect(document.activeElement).toBe(other);
    other.remove();
  });

  it.each([
    undefined,
    { value: Infinity, label: 'Bad' },
    { value: 'x', label: '' },
    { value: 'x', label: 'X', disabled: true },
  ])('rejects invalid create result %o', async (result) => {
    const { component, input } = controlled({ create: () => result });
    await open(input);
    await input.setValue('新建');
    await input.trigger('keydown', { key: 'Enter' });
    await flushPromises();
    expect(component.get('[role="alert"]').text()).toContain('创建结果无效');
    expect(component.emitted('change')).toBeUndefined();
  });

  it('reuses a returned duplicate and rejects disabled duplicates', async () => {
    const { component, input, value, setProps } = controlled({
      create: () => ({ value: 'design', label: '不同名称' }),
    });
    await open(input);
    await input.setValue('新名称');
    await input.trigger('keydown', { key: 'Enter' });
    await flushPromises();
    expect(value.value).toBe('design');
    expect(component.emitted('created')).toBeUndefined();
    await setProps({ create: () => ({ value: 'locked', label: 'Locked' }) });
    await open(input);
    await input.setValue('另一个');
    await input.trigger('keydown', { key: 'Enter' });
    await flushPromises();
    expect(component.get('[role="alert"]').text()).toBe('此选项已存在且不可选择');
  });

  it('clears single selection and never opens or creates while disabled', async () => {
    const { component, input, value, setProps } = controlled({ clearable: true }, 'design');
    await component.get('button').trigger('click');
    expect(value.value).toBeUndefined();
    await setProps({ disabled: true });
    await input.trigger('click');
    await input.setValue('new');
    await input.trigger('keydown', { key: 'Enter' });
    await flushPromises();
    expect(input.attributes('aria-expanded')).toBe('false');
    expect(component.emitted('created')).toBeUndefined();
  });
});

describe('CreatableSelect name length', () => {
  it('defaults to 50, blocks overlong creation and allows correction', async () => {
    const create = vi.fn((label: string) => ({ value: label, label }));
    const { component, input, list, value } = controlled({ create });
    expect(input.attributes('maxlength')).toBe('50');
    await open(input);
    await input.setValue('a'.repeat(51));
    await input.trigger('keydown', { key: 'Enter' });
    await flushPromises();
    expect(create).not.toHaveBeenCalled();
    expect(component.get('[role="alert"]').text()).toBe('名称最多 50 个字符');
    expect(list().some((item) => item.textContent?.startsWith('创建'))).toBe(false);
    await input.setValue('a'.repeat(50));
    await input.trigger('keydown', { key: 'Enter' });
    await flushPromises();
    expect(value.value).toBe('a'.repeat(50));
    expect(component.find('[role="alert"]').exists()).toBe(false);
  });

  it('normalizes limits, rejects overlong callback names and preserves existing long options', async () => {
    const long = '超长名称'.repeat(20);
    const { component, input, list, setProps, value } = controlled({
      maxlength: 5,
      create: () => ({ value: 'new', label: long }),
    });
    await open(input);
    await input.setValue('新建');
    await input.trigger('keydown', { key: 'Enter' });
    await flushPromises();
    expect(component.get('[role="alert"]').text()).toBe('名称最多 5 个字符');
    expect(component.emitted('created')).toBeUndefined();
    await setProps({ options: [{ value: 'old', label: long }], maxlength: NaN });
    expect(input.attributes('maxlength')).toBe('50');
    await input.setValue('');
    await click(list()[0]);
    expect(value.value).toBe('old');
    expect(input.element.value).toBe(long);
    await setProps({ maxlength: 0 });
    expect(input.attributes('maxlength')).toBe('1');
  });
});
