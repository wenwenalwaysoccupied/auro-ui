import { afterEach, describe, expect, it } from 'vitest';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import { defineComponent, h, ref } from 'vue';
import { BatchInput, type BatchInputInstance } from '../src/components/batch-input';

enableAutoUnmount(afterEach);

const controlled = (props: Record<string, unknown> = {}, initial: string[] = []) => {
  const values = ref(initial);
  const wrapper = mount(
    defineComponent({
      setup: () => () =>
        h(BatchInput, {
          ...props,
          modelValue: values.value,
          'onUpdate:modelValue': (next: string[]) => {
            values.value = next;
          },
        }),
    }),
  );
  return { wrapper, component: wrapper.findComponent(BatchInput), values };
};
const api = (wrapper: ReturnType<typeof controlled>['component']) =>
  wrapper.vm as unknown as BatchInputInstance;

describe('BatchInput', () => {
  it('splits spreadsheet/plain-text delimiters, normalizes email and reports duplicate entries', async () => {
    const { component, values } = controlled({ type: 'email' }, ['first@example.com']);
    await component.get('textarea').trigger('paste', {
      clipboardData: {
        getData: () =>
          ' FIRST@EXAMPLE.COM， second@example.com\nthird@example.com;second@example.com\twrong 、fourth@example.com； ',
      },
    });
    expect(values.value).toEqual([
      'first@example.com',
      'second@example.com',
      'third@example.com',
      'wrong',
      'fourth@example.com',
    ]);
    expect(component.emitted('import')?.[0]).toEqual([
      {
        values: values.value,
        added: ['second@example.com', 'third@example.com', 'wrong', 'fourth@example.com'],
        duplicates: ['first@example.com', 'second@example.com'],
        overflow: [],
      },
    ]);
    expect(api(component).validate()).toEqual([
      { index: 3, value: 'wrong', message: '邮箱格式不正确' },
    ]);
    expect(component.findAll('.au-batch-input__item--invalid')).toHaveLength(1);
  });

  it('retains overflow and re-adds it after room becomes available', async () => {
    const { component, values } = controlled({ max: 2 });
    await component.get('textarea').setValue('a,b,c,d');
    await component.get('textarea').trigger('keydown', { key: 'Enter' });
    expect(values.value).toEqual(['a', 'b']);
    expect(component.get('textarea').element.value).toBe('c\nd');
    await component.get('[aria-label="移除 a"]').trigger('click');
    api(component).commit();
    await component.vm.$nextTick();
    expect(values.value).toEqual(['b', 'c']);
    expect(component.get('textarea').element.value).toBe('d');
    expect(component.get('[role="status"]').text()).toContain('超出上限');
  });

  it('edits invalid values, blocks duplicate/empty/multiple values and supports cancellation', async () => {
    const { component, values } = controlled({ type: 'email' }, ['bad', 'used@example.com']);
    await component.get('.au-batch-input__invalid').trigger('click');
    const editor = () => component.get('.au-batch-input__editor input');
    for (const [value, message] of [
      ['', '内容不能为空'],
      ['one two', '每项只能'],
      ['used@example.com', '此项已存在'],
      ['still-wrong', '邮箱格式不正确'],
    ]) {
      await editor().setValue(value);
      await editor().trigger('keydown', { key: 'Enter' });
      expect(component.get('[role="alert"]').text()).toContain(message);
      expect(values.value[0]).toBe('bad');
    }
    await editor().setValue('new@example.com');
    await component.get('[aria-label="保存修改"]').trigger('click');
    expect(values.value).toEqual(['new@example.com', 'used@example.com']);
    expect(api(component).validate()).toEqual([]);
    await component.get('[aria-label="修改 new@example.com"]').trigger('click');
    await editor().setValue('discard@example.com');
    await editor().trigger('keydown', { key: 'Escape' });
    expect(values.value[0]).toBe('new@example.com');
    expect(component.find('.au-batch-input__editor').exists()).toBe(false);
  });

  it('does not submit during IME composition or Shift+Enter', async () => {
    const { component, values } = controlled();
    const input = component.get('textarea');
    await input.trigger('compositionstart');
    await input.setValue('中文');
    await input.trigger('keydown', { key: 'Enter', isComposing: true });
    api(component).commit();
    expect(values.value).toEqual([]);
    await input.trigger('compositionend');
    await input.trigger('keydown', { key: 'Enter', shiftKey: true });
    expect(values.value).toEqual([]);
    await input.trigger('keydown', { key: 'Enter' });
    expect(values.value).toEqual(['中文']);
  });

  it.each(['disabled', 'readonly'])('guards all mutations when %s', async (state) => {
    const { component, values } = controlled({ [state]: true }, ['existing']);
    const input = component.get('textarea');
    await input.trigger('paste', { clipboardData: { getData: () => 'new' } });
    await input.setValue('draft');
    api(component).commit();
    api(component).add('new');
    expect(values.value).toEqual(['existing']);
    expect(component.emitted('change')).toBeUndefined();
    expect(component.find('.au-batch-input__remove').exists()).toBe(false);
    expect(component.find('.au-batch-input__clear').exists()).toBe(false);
    expect(component.get('.au-batch-input__value').attributes('disabled')).toBeDefined();
  });

  it('checks phone numbers and lets a custom validator replace format checks', async () => {
    const component = mount(BatchInput, {
      props: { type: 'phone', modelValue: ['13800138000', '123', '138001380001'] },
    });
    expect(
      api(component)
        .validate()
        .map((issue) => issue.index),
    ).toEqual([1, 2]);
    await component.setProps({ validator: (value: string) => value === '123' || '只允许 123' });
    expect(
      api(component)
        .validate()
        .map((issue) => issue.index),
    ).toEqual([0, 2]);
  });

  it('inserts pasted text at the selection and preserves drafts when clearing the list', async () => {
    const { component, values } = controlled({}, ['old']);
    const input = component.get('textarea');
    await input.setValue('one replace three');
    input.element.setSelectionRange(4, 11);
    await input.trigger('paste', { clipboardData: { getData: () => 'two' } });
    expect(values.value).toEqual(['old', 'one', 'two', 'three']);
    await input.setValue('keep');
    await component.get('.au-batch-input__clear').trigger('click');
    expect(values.value).toEqual([]);
    expect(input.element.value).toBe('keep');
  });

  it('reflects external updates and abandons editing when the original item changes', async () => {
    const component = mount(BatchInput, { props: { modelValue: ['first'] } });
    await component.get('.au-batch-input__value').trigger('click');
    await component.setProps({ modelValue: ['external'] });
    expect(component.find('.au-batch-input__editor').exists()).toBe(false);
    expect(component.get('.au-batch-input__value').text()).toBe('external');
    await component.get('.au-batch-input__value').trigger('click');
    await component.setProps({ readonly: true });
    expect(component.find('.au-batch-input__editor').exists()).toBe(false);
    expect(component.emitted('change')).toBeUndefined();
  });

  it('adds text through the public API without dropping a pending draft', async () => {
    const { component, values } = controlled();
    await component.get('textarea').setValue('draft');
    api(component).add('one;two');
    await component.vm.$nextTick();
    expect(values.value).toEqual(['draft', 'one', 'two']);
    expect(component.emitted('change')).toHaveLength(1);
  });
});
