import { afterEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { defineComponent, h, ref } from 'vue';
import { InlineEdit, type InlineEditInstance } from '../src/components/inline-edit';

enableAutoUnmount(afterEach);
const controlled = (props: Record<string, unknown> = {}, initial = '项目名称') => {
  const value = ref(initial);
  const wrapper = mount(
    defineComponent({
      setup: () => () =>
        h(InlineEdit, {
          ...props,
          modelValue: value.value,
          'onUpdate:modelValue': (next: string) => {
            value.value = next;
          },
        }),
    }),
    { attachTo: document.body },
  );
  return { wrapper, component: wrapper.findComponent(InlineEdit), value };
};
const api = (component: ReturnType<typeof controlled>['component']) =>
  component.vm as unknown as InlineEditInstance;

describe('InlineEdit', () => {
  it('keeps a draft until explicit save, trims it and restores focus to the trigger', async () => {
    const { component, value } = controlled();
    await component.get('button').trigger('click');
    const input = component.get('input');
    expect(input.element).toBe(document.activeElement);
    expect(input.element.selectionStart).toBe(0);
    expect(input.element.selectionEnd).toBe(value.value.length);
    await input.setValue('  新的项目名称  ');
    await input.trigger('blur');
    expect(value.value).toBe('项目名称');
    expect(component.find('input').exists()).toBe(true);
    await input.trigger('keydown', { key: 'Enter' });
    await flushPromises();
    expect(value.value).toBe('新的项目名称');
    expect(component.emitted('change')).toEqual([['新的项目名称', '项目名称']]);
    expect(component.get('button').element).toBe(document.activeElement);
  });

  it('validates without losing the draft, clears the error on input and allows cancellation', async () => {
    const { component, value } = controlled({
      validator: (value: string) => !!value || '请填写名称',
    });
    await api(component).edit();
    await component.get('input').setValue(' ');
    await api(component).save();
    expect(component.get('[role="alert"]').text()).toBe('请填写名称');
    expect(component.get('input').attributes('aria-invalid')).toBe('true');
    expect(component.emitted('error')).toBeUndefined();
    await component.get('input').setValue('草稿');
    expect(component.find('[role="alert"]').exists()).toBe(false);
    await component.get('input').trigger('keydown', { key: 'Escape' });
    expect(value.value).toBe('项目名称');
    expect(component.emitted('cancel')).toHaveLength(1);
    await api(component).edit();
    expect(component.get('input').element.value).toBe('项目名称');
    await component.get('[aria-label="取消修改内容"]').trigger('click');
    expect(component.emitted('cancel')).toHaveLength(2);
  });

  it('ignores unchanged values, supports whitespace and empty values when allowed', async () => {
    const save = vi.fn();
    const { component, value } = controlled({ save, trim: false });
    await api(component).edit();
    await api(component).save();
    expect(save).not.toHaveBeenCalled();
    expect(component.emitted('change')).toBeUndefined();
    await api(component).edit();
    await component.get('input').setValue('  空格  ');
    await api(component).save();
    expect(value.value).toBe('  空格  ');
    await api(component).edit();
    await component.get('input').setValue('');
    await api(component).save();
    await flushPromises();
    expect(value.value).toBe('');
    expect(component.text()).toContain('点击填写');
  });

  it('blocks submission during IME composition', async () => {
    const { component, value } = controlled();
    await api(component).edit();
    const input = component.get('input');
    await input.trigger('compositionstart');
    await input.setValue('中文');
    await input.trigger('keydown', { key: 'Enter', isComposing: true });
    await input.trigger('keydown', { key: 'Escape' });
    await api(component).save();
    expect(value.value).toBe('项目名称');
    expect(component.find('input').exists()).toBe(true);
    await input.trigger('compositionend');
    await input.trigger('keydown', { key: 'Enter' });
    await flushPromises();
    expect(value.value).toBe('中文');
  });

  it('waits for save, prevents duplicate requests and retains the draft for retry', async () => {
    let rejectSave!: (error: Error) => void;
    const save = vi
      .fn()
      .mockImplementationOnce(
        () =>
          new Promise<void>((_resolve, reject) => {
            rejectSave = reject;
          }),
      )
      .mockResolvedValue(undefined);
    const { component, value } = controlled({ save });
    await api(component).edit();
    await component.get('input').setValue('新名称');
    const pending = api(component).save();
    await component.vm.$nextTick();
    expect(component.get('input').attributes('readonly')).toBeDefined();
    expect(component.get('[role="status"]').text()).toBe('正在保存…');
    expect(
      component.findAll('button').every((button) => button.attributes('disabled') !== undefined),
    ).toBe(true);
    await api(component).save();
    api(component).cancel();
    expect(save).toHaveBeenCalledTimes(1);
    expect(value.value).toBe('项目名称');
    rejectSave(new Error('名称已存在'));
    await pending;
    await flushPromises();
    expect(component.get('[role="alert"]').text()).toBe('名称已存在');
    expect(component.get('input').element.value).toBe('新名称');
    expect(component.emitted('error')).toHaveLength(1);
    await api(component).save();
    expect(value.value).toBe('新名称');
    expect(save).toHaveBeenCalledTimes(2);
  });

  it.each(['modelValue', 'disabled', 'readonly', 'unmount'])(
    'invalidates a pending save when %s changes',
    async (state) => {
      let resolveSave!: () => void;
      let signal!: AbortSignal;
      const component = mount(InlineEdit, {
        props: {
          modelValue: '初始值',
          save: (_value, context) => {
            signal = context.signal;
            return new Promise<void>((resolve) => {
              resolveSave = resolve;
            });
          },
        },
      });
      const instance = component.vm as unknown as InlineEditInstance;
      await instance.edit();
      await component.get('input').setValue('旧请求');
      const pending = instance.save();
      if (state === 'unmount') component.unmount();
      else await component.setProps({ [state]: state === 'modelValue' ? '外部新值' : true });
      expect(signal.aborted).toBe(true);
      resolveSave();
      await pending;
      expect(component.emitted('update:modelValue')).toBeUndefined();
      expect(component.emitted('error')).toBeUndefined();
      if (state !== 'unmount') expect(component.find('input').exists()).toBe(false);
    },
  );

  it.each(['disabled', 'readonly'])('prevents editing in %s state', async (state) => {
    const component = mount(InlineEdit, { props: { [state]: true, modelValue: '内容' } });
    await (component.vm as unknown as InlineEditInstance).edit();
    expect(component.find('input').exists()).toBe(false);
    expect(component.emitted('edit')).toBeUndefined();
  });

  it('shows generic errors for non-Error failures and handles thrown validators', async () => {
    const { component } = controlled({
      validator: () => {
        throw 'failure';
      },
    });
    await api(component).edit();
    await component.get('input').setValue('new');
    await api(component).save();
    await flushPromises();
    expect(component.get('[role="alert"]').text()).toBe('保存失败，请重试');
    expect(component.emitted('update:modelValue')).toBeUndefined();
  });
});
