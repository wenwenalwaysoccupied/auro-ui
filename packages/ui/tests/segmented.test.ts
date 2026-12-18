/* eslint-disable vue/one-component-per-file -- Test fixtures mount multiple independent controls in one Vue app. */
import { afterEach, describe, expect, it } from 'vitest';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import { defineComponent, h, ref } from 'vue';
import { Segmented } from '../src/components/segmented';

enableAutoUnmount(afterEach);
const controlled = (
  props: Record<string, unknown> = {},
  initial: string | number | undefined = 'week',
) => {
  const value = ref(initial);
  const wrapper = mount(
    defineComponent({
      setup: () => () =>
        h(Segmented, {
          options: ['day', 'week', 'month'],
          ...props,
          modelValue: value.value,
          'onUpdate:modelValue': (next: string | number) => {
            value.value = next;
          },
        }),
    }),
    { attachTo: document.body },
  );
  return { wrapper, component: wrapper.findComponent(Segmented), value };
};

describe('Segmented', () => {
  it('selects primitive options without changing number types or emitting for the current selection', async () => {
    const { component, value } = controlled({ options: [1, '1', 2] }, 1);
    const inputs = component.findAll('input');
    expect(inputs.map((input) => input.element.checked)).toEqual([true, false, false]);
    await inputs[0].trigger('change');
    expect(component.emitted('change')).toBeUndefined();
    await inputs[1].setValue();
    expect(value.value).toBe('1');
    expect(component.emitted('change')).toEqual([['1']]);
    await inputs[2].setValue();
    expect(value.value).toBe(2);
    expect(inputs[2].element.checked).toBe(true);
  });

  it('uses native radio grouping and label, and only one enabled tab stop', async () => {
    const component = mount(Segmented, {
      props: { options: ['a', 'b', 'c'], label: '视图', name: 'view' },
    });
    expect(component.attributes('role')).toBe('radiogroup');
    expect(component.attributes('aria-label')).toBe('视图');
    expect(component.findAll('input').map((input) => input.attributes('name'))).toEqual([
      'view',
      'view',
      'view',
    ]);
    expect(component.findAll('input').map((input) => input.attributes('tabindex'))).toEqual([
      '0',
      '-1',
      '-1',
    ]);
    expect(component.findAll('input').some((input) => input.element.checked)).toBe(false);
    expect(component.emitted('update:modelValue')).toBeUndefined();
    await component.setProps({ modelValue: 'c' });
    expect(component.findAll('input').map((input) => input.attributes('tabindex'))).toEqual([
      '-1',
      '-1',
      '0',
    ]);
    expect(component.emitted('change')).toBeUndefined();
  });

  it('cycles with keyboard, skips disabled options and supports Home and End', async () => {
    const { component, value } = controlled(
      { options: ['day', { value: 'week', label: 'Week', disabled: true }, 'month'] },
      'day',
    );
    const inputs = component.findAll('input');
    await inputs[0].trigger('keydown', { key: 'ArrowRight' });
    expect(value.value).toBe('month');
    expect(document.activeElement).toBe(inputs[2].element);
    await inputs[2].trigger('keydown', { key: 'ArrowDown' });
    expect(value.value).toBe('day');
    await inputs[0].trigger('keydown', { key: 'ArrowLeft' });
    expect(value.value).toBe('month');
    await inputs[2].trigger('keydown', { key: 'Home' });
    expect(value.value).toBe('day');
    await inputs[0].trigger('keydown', { key: 'End' });
    expect(value.value).toBe('month');
    await inputs[2].trigger('keydown', { key: 'ArrowUp' });
    expect(value.value).toBe('day');
  });

  it('reverses horizontal keyboard movement in RTL and ignores unrelated/modified keys', async () => {
    const { component, value } = controlled({ style: 'direction: rtl' });
    const inputs = component.findAll('input');
    await inputs[1].trigger('keydown', { key: 'ArrowRight' });
    expect(value.value).toBe('day');
    await inputs[0].trigger('keydown', { key: 'ArrowLeft' });
    expect(value.value).toBe('week');
    for (const key of ['Escape', 'Tab', 'Enter']) await inputs[1].trigger('keydown', { key });
    await inputs[1].trigger('keydown', { key: 'ArrowRight', ctrlKey: true });
    expect(value.value).toBe('week');
  });

  it('blocks all selection paths while disabled and retains values when options change', async () => {
    const component = mount(Segmented, {
      props: { modelValue: 'a', options: ['a', 'b'], disabled: true },
    });
    await component.get('input').trigger('change');
    await component.get('input').trigger('keydown', { key: 'End' });
    expect(
      component.findAll('input').every((input) => input.attributes('disabled') !== undefined),
    ).toBe(true);
    expect(component.findAll('input').every((input) => input.attributes('tabindex') === '-1')).toBe(
      true,
    );
    expect(component.emitted('change')).toBeUndefined();
    await component.setProps({
      disabled: false,
      options: [{ value: 'a', label: 'A', disabled: true }, 'b'],
    });
    expect(component.findAll('input')[0].element.checked).toBe(true);
    expect(component.findAll('input')[1].attributes('tabindex')).toBe('0');
    await component.findAll('input')[0].trigger('change');
    expect(component.emitted('change')).toBeUndefined();
    await component.setProps({ options: ['b'] });
    expect(component.get('input').element.checked).toBe(false);
    expect(component.emitted('update:modelValue')).toBeUndefined();
    await component.setProps({ options: [] });
    expect(component.findAll('input')).toHaveLength(0);
  });

  it('generates distinct names and renders icons and custom options', () => {
    const pair = mount(
      defineComponent({
        setup: () => () =>
          h('div', {}, [
            h(Segmented, { options: ['a'] }),
            h(Segmented, {
              options: [{ value: 'list', label: '列表', icon: 'list' }],
              modelValue: 'list',
              block: true,
              size: 'small',
            }),
          ]),
      }),
    );
    const [first, second] = pair.findAllComponents(Segmented);
    expect(first.get('input').attributes('name')).not.toBe(second.get('input').attributes('name'));
    expect(second.find('svg').exists()).toBe(true);
    expect(second.classes()).toContain('au-segmented--block');
    expect(second.classes()).toContain('au-segmented--small');
    const custom = mount(Segmented, {
      props: { options: ['a'], modelValue: 'a' },
      slots: { option: ({ option, selected }) => h('strong', {}, `${option.label}:${selected}`) },
    });
    expect(custom.get('strong').text()).toBe('a:true');
  });
});
