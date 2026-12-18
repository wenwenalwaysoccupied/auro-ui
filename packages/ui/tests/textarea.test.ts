import { afterEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import { Textarea, type TextareaInstance } from '../src/components/textarea';

enableAutoUnmount(afterEach);
afterEach(() => vi.unstubAllGlobals());

describe('Textarea', () => {
  it('binds text and forwards native attributes to the input', async () => {
    const wrapper = mount(Textarea, {
      props: { modelValue: '原始内容', label: '备注' },
      attrs: {
        id: 'notes',
        name: 'notes',
        required: true,
        class: 'custom-input',
        'aria-describedby': 'hint',
      },
    });
    const input = wrapper.get('textarea');
    expect(input.element.value).toBe('原始内容');
    expect(wrapper.get('label').attributes('for')).toBe('notes');
    expect(input.attributes('id')).toBe('notes');
    expect(input.attributes('name')).toBe('notes');
    expect(input.attributes('required')).toBeDefined();
    expect(input.classes()).toContain('custom-input');
    expect(input.attributes('aria-describedby')).toBe('hint');
    await input.setValue('修改后的内容\n第二行');
    expect(wrapper.emitted('update:modelValue')).toEqual([['修改后的内容\n第二行']]);
    expect(wrapper.emitted('input')?.[0]?.[0]).toBe('修改后的内容\n第二行');
    expect(wrapper.emitted('change')?.[0]).toEqual(['修改后的内容\n第二行']);
    await wrapper.setProps({ modelValue: '来自外部' });
    expect(input.element.value).toBe('来自外部');
  });

  it('publishes once after IME composition and counts committed content', async () => {
    const wrapper = mount(Textarea, { props: { showCount: true } });
    const input = wrapper.get('textarea');
    await input.trigger('compositionstart');
    input.element.value = '中文';
    await input.trigger('input', { isComposing: true });
    await input.trigger('change');
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    expect(wrapper.emitted('change')).toBeUndefined();
    expect(wrapper.get('.au-textarea__count').text()).toBe('0');
    await input.trigger('compositionend');
    await input.trigger('input');
    expect(wrapper.emitted('update:modelValue')).toEqual([['中文']]);
    expect(wrapper.get('.au-textarea__count').text()).toBe('2');
    input.element.value = '中文A';
    await input.trigger('input');
    expect(wrapper.emitted('update:modelValue')).toHaveLength(2);
    await input.trigger('compositionend');
    expect(wrapper.emitted('update:modelValue')).toHaveLength(2);
  });

  it('retains external content above maxlength and associates errors and count', async () => {
    const wrapper = mount(Textarea, {
      props: { modelValue: '字😀', maxlength: 2, showCount: true, error: '内容太长' },
      attrs: { 'aria-describedby': 'hint' },
    });
    const input = wrapper.get('textarea');
    expect(input.element.value).toBe('字😀');
    expect(input.attributes('maxlength')).toBe('2');
    expect(wrapper.get('.au-textarea__count').text()).toBe('3 / 2');
    expect(input.attributes('aria-invalid')).toBe('true');
    const described = input.attributes('aria-describedby')?.split(' ');
    expect(described).toContain('hint');
    expect(described).toContain(wrapper.get('[role="alert"]').attributes('id'));
    expect(described).toContain(wrapper.get('.au-textarea__count').attributes('id'));
    await wrapper.setProps({ maxlength: 0, error: undefined });
    expect(input.attributes('maxlength')).toBe('0');
    expect(wrapper.find('[role="alert"]').exists()).toBe(false);
    await wrapper.setProps({ maxlength: -1 });
    expect(input.attributes('maxlength')).toBeUndefined();
    expect(wrapper.get('.au-textarea__count').text()).toBe('3');
    await wrapper.setProps({ maxlength: NaN, rows: Infinity });
    expect(input.attributes('maxlength')).toBeUndefined();
    expect(input.attributes('rows')).toBe('3');
    await wrapper.setProps({ rows: 0, maxlength: 4.9 });
    expect(input.attributes('rows')).toBe('1');
    expect(input.attributes('maxlength')).toBe('4');
  });

  it.each(['disabled', 'readonly'])(
    'prevents input events from mutating %s content',
    async (state) => {
      const wrapper = mount(Textarea, { props: { modelValue: '原始内容', [state]: true } });
      const input = wrapper.get('textarea');
      input.element.value = 'new';
      await input.trigger('input');
      await input.trigger('compositionstart');
      await input.trigger('compositionend');
      await input.trigger('change');
      expect(wrapper.emitted('input')).toBeUndefined();
      expect(wrapper.emitted('update:modelValue')).toBeUndefined();
      expect(wrapper.emitted('change')).toBeUndefined();
    },
  );

  it('exposes focus, blur and select and emits focus events', async () => {
    const wrapper = mount(Textarea, {
      props: { modelValue: 'select this' },
      attachTo: document.body,
    });
    const api = wrapper.vm as unknown as TextareaInstance;
    api.focus({ preventScroll: true });
    await wrapper.vm.$nextTick();
    expect(wrapper.get('textarea').element).toBe(document.activeElement);
    expect(wrapper.emitted('focus')).toHaveLength(1);
    api.select();
    expect(wrapper.get('textarea').element.selectionEnd).toBe(11);
    api.blur();
    expect(wrapper.emitted('blur')).toHaveLength(1);
    api.resize();
  });

  it('observes width changes and cleans up browser listeners', () => {
    const observe = vi.fn();
    const disconnect = vi.fn();
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = observe;
        disconnect = disconnect;
      },
    );
    const remove = vi.spyOn(window, 'removeEventListener');
    const wrapper = mount(Textarea, { props: { autosize: true } });
    expect(observe).toHaveBeenCalledWith(wrapper.get('textarea').element);
    wrapper.unmount();
    expect(disconnect).toHaveBeenCalledOnce();
    expect(remove).toHaveBeenCalledWith('resize', expect.any(Function));
    remove.mockRestore();
  });
});
