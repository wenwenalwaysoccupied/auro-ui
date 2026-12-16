import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mount, enableAutoUnmount, flushPromises } from '@vue/test-utils';
import { h, nextTick } from 'vue';
import {
  Alert,
  Checkbox,
  CheckboxGroup,
  Dropdown,
  Radio,
  RadioGroup,
  Select,
  Switch,
  Transfer,
  Tree,
  type ChoiceValue,
  type TreeNode,
} from '../src/index';

enableAutoUnmount(afterEach);
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.innerHTML = '';
});
const choices = [
  { value: 1, label: 'One' },
  { value: 'locked', label: 'Locked', disabled: true },
  { value: 2, label: 'Two' },
];
const rect = (top = 100, left = 100, width = 220, height = 42) => ({
  x: left,
  y: top,
  top,
  left,
  width,
  height,
  right: left + width,
  bottom: top + height,
  toJSON: () => ({}),
});
const click = async (selector: string) => {
  (document.querySelector(selector) as HTMLElement).click();
  await flushPromises();
};
const key = async (element: Element, value: string) => {
  element.dispatchEvent(
    new KeyboardEvent('keydown', { key: value, bubbles: true, cancelable: true }),
  );
  await flushPromises();
};

describe('native choice controls', () => {
  it('keeps numeric values, generated radio names and explicit form attributes', async () => {
    const wrapper = mount(RadioGroup, {
      props: { options: choices, modelValue: 1, label: 'Plan' },
    });
    expect(wrapper.attributes('role')).toBe('radiogroup');
    expect(wrapper.find('input').element.checked).toBe(true);
    expect(wrapper.findAll('input')[1].element.disabled).toBe(true);
    const pair = mount({
      render: () =>
        h('form', [h(RadioGroup, { options: choices }), h(RadioGroup, { options: choices })]),
    });
    const groups = pair.findAll('[role="radiogroup"]');
    expect(groups[0].get('input').attributes('name')).not.toBe(
      groups[1].get('input').attributes('name'),
    );
    await wrapper.findAll('input')[2].setValue(true);
    expect(wrapper.emitted('update:modelValue')).toEqual([[2]]);
    expect(wrapper.emitted('change')).toEqual([[2]]);
    await wrapper.setProps({ disabled: true, direction: 'vertical' });
    await wrapper.findAll('input')[0].trigger('change');
    expect(wrapper.emitted('change')).toHaveLength(1);
    expect(wrapper.classes()).toContain('au-radio-group--vertical');
    const single = mount(Radio, {
      props: { value: 'x' },
      attrs: { 'aria-label': 'Custom radio', name: 'custom' },
    });
    expect(single.get('input').attributes('aria-label')).toBe('Custom radio');
    await single.get('input').setValue(true);
    expect(single.emitted('change')).toEqual([['x']]);
    const custom = mount(RadioGroup, {
      props: { options: choices, name: 'form-plan' },
      slots: { option: ({ option }) => h('b', option.label) },
    });
    expect(custom.find('input').attributes('name')).toBe('form-plan');
    expect(custom.findAll('b')).toHaveLength(3);
  });
  it('supports native mixed state, attrs and disabled guards', async () => {
    const wrapper = mount(Checkbox, {
      props: { indeterminate: true, name: 'all' },
      attrs: { 'aria-label': 'All', tabindex: -1 },
    });
    const input = wrapper.get('input');
    expect(input.element.indeterminate).toBe(true);
    expect(input.attributes('aria-checked')).toBe('mixed');
    expect(input.attributes('aria-label')).toBe('All');
    await input.setValue(true);
    expect(wrapper.emitted('change')).toEqual([[true]]);
    await wrapper.setProps({ disabled: true });
    await input.trigger('change');
    expect(wrapper.emitted('change')).toHaveLength(1);
  });
  it('limits checkbox selections while allowing removal and preserving value types', async () => {
    const wrapper = mount(CheckboxGroup, {
      props: { options: choices, modelValue: [1], max: 1, direction: 'vertical' },
      slots: { option: ({ option }) => h('b', option.label) },
    });
    expect(wrapper.findAll('input')[2].element.disabled).toBe(true);
    await wrapper.findAll('input')[0].setValue(false);
    expect(wrapper.emitted('change')).toEqual([[[]]]);
    await wrapper.setProps({ modelValue: [], max: 2 });
    await wrapper.findAll('input')[2].setValue(true);
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([[2]]);
    await wrapper.setProps({ modelValue: [2], disabled: true });
    await wrapper.findAll('input')[0].trigger('change');
    expect(wrapper.emitted('change')).toHaveLength(2);
    await wrapper.setProps({ disabled: false, max: 0, modelValue: [] });
    expect(wrapper.findAll('input').every((input) => input.element.disabled)).toBe(true);
    expect(wrapper.findAll('b')).toHaveLength(3);
  });
  it('switch emits controlled updates and blocks disabled/loading clicks', async () => {
    const wrapper = mount(Switch, {
      props: { label: 'Publish', checkedText: 'On', uncheckedText: 'Off' },
    });
    expect(wrapper.text()).toBe('Off');
    await wrapper.trigger('click');
    expect(wrapper.emitted('change')).toEqual([[true]]);
    expect(wrapper.attributes('aria-checked')).toBe('false');
    await wrapper.setProps({ modelValue: true });
    expect(wrapper.text()).toBe('On');
    await wrapper.trigger('click');
    expect(wrapper.emitted('change')?.at(-1)).toEqual([false]);
    await wrapper.setProps({ loading: true });
    expect(wrapper.attributes('aria-busy')).toBe('true');
    expect(wrapper.find('.au-spinner').exists()).toBe(true);
    await wrapper.trigger('click');
    await wrapper.setProps({ loading: false, disabled: true });
    await wrapper.trigger('click');
    expect(wrapper.emitted('change')).toHaveLength(2);
  });
});

describe('floating controls', () => {
  beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(() => rect());
  });
  it('select single selection, clear, accessible error and custom option', async () => {
    const wrapper = mount(Select, {
      attachTo: document.body,
      props: { options: choices, clearable: true, label: 'Plan', error: 'Required' },
      slots: { option: ({ option }) => h('b', option.label) },
    });
    const trigger = wrapper.get('[role="combobox"]');
    expect(trigger.attributes('aria-invalid')).toBe('true');
    expect(document.getElementById(trigger.attributes('aria-describedby')!)?.textContent).toBe(
      'Required',
    );
    await trigger.trigger('click');
    await flushPromises();
    expect(document.activeElement?.textContent).toBe('One');
    expect(document.querySelector('[role="listbox"] b')?.textContent).toBe('One');
    await click('[role="option"]:last-child');
    expect(wrapper.emitted('change')).toEqual([[2]]);
    expect(document.querySelector('[role="listbox"]')).toBeNull();
    expect(document.activeElement).toBe(trigger.element);
    await wrapper.setProps({ modelValue: 2 });
    await wrapper.get('.au-select__clear').trigger('click');
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([undefined]);
    await wrapper.setProps({ disabled: true });
    await trigger.trigger('keydown', { key: 'ArrowDown' });
    await flushPromises();
    expect(document.querySelector('[role="listbox"]')).toBeNull();
  });
  it('select navigates enabled options with arrows, Home, End and restores focus on Escape', async () => {
    const wrapper = mount(Select, { attachTo: document.body, props: { options: choices } });
    const trigger = wrapper.get('button');
    await trigger.trigger('keydown', { key: 'ArrowUp' });
    await flushPromises();
    expect(document.activeElement?.textContent).toBe('Two');
    await key(document.activeElement!, 'Home');
    expect(document.activeElement?.textContent).toBe('One');
    await key(document.activeElement!, 'ArrowDown');
    expect(document.activeElement?.textContent).toBe('Two');
    await key(document.activeElement!, 'ArrowDown');
    expect(document.activeElement?.textContent).toBe('One');
    await key(document.activeElement!, 'End');
    expect(document.activeElement?.textContent).toBe('Two');
    await key(document.activeElement!, 'Escape');
    expect(document.querySelector('[role="listbox"]')).toBeNull();
    expect(document.activeElement).toBe(trigger.element);
  });
  it('multiple select filters, removes selected values and clears without closing', async () => {
    const wrapper = mount(Select, {
      attachTo: document.body,
      props: {
        options: choices,
        multiple: true,
        searchable: true,
        clearable: true,
        modelValue: [1],
      },
    });
    await wrapper.get('[role="combobox"]').trigger('click');
    await flushPromises();
    const search = document.querySelector('input')!;
    expect(document.activeElement).toBe(search);
    search.value = 'two';
    search.dispatchEvent(new Event('input', { bubbles: true }));
    await nextTick();
    expect(document.querySelectorAll('[role="option"]')).toHaveLength(1);
    await key(search, 'Home');
    expect(document.activeElement).toBe(search);
    await key(search, 'ArrowDown');
    await click('[role="option"]');
    expect(wrapper.emitted('change')).toEqual([[[1, 2]]]);
    expect(document.querySelector('[role="listbox"]')?.getAttribute('aria-multiselectable')).toBe(
      'true',
    );
    await wrapper.setProps({ modelValue: [1, 2] });
    await click('[role="option"]');
    expect(wrapper.emitted('change')?.at(-1)).toEqual([[1]]);
    search.value = 'absent';
    search.dispatchEvent(new Event('input', { bubbles: true }));
    await nextTick();
    expect(document.querySelector('.au-select__empty')?.textContent).toContain('没有匹配');
    await wrapper.get('.au-select__clear').trigger('click');
    expect(wrapper.emitted('change')?.at(-1)).toEqual([[]]);
  });
  it('dropdown skips disabled actions, emits the item, supports slots and empty lists', async () => {
    const items = [
      { key: 'edit', label: 'Edit' },
      { key: 'locked', label: 'Locked', disabled: true },
      { key: 'delete', label: 'Delete', danger: true, divided: true },
    ];
    const wrapper = mount(Dropdown, {
      attachTo: document.body,
      props: { items },
      slots: { default: 'Actions', item: ({ item }) => h('b', item.label) },
    });
    await wrapper.get('button').trigger('keydown', { key: 'ArrowDown' });
    await flushPromises();
    expect(document.activeElement?.textContent).toBe('Edit');
    await key(document.activeElement!, 'ArrowDown');
    expect(document.activeElement?.textContent).toBe('Delete');
    await key(document.activeElement!, 'Home');
    expect(document.activeElement?.textContent).toBe('Edit');
    await key(document.activeElement!, 'End');
    expect(document.activeElement?.textContent).toBe('Delete');
    await click('[role="menuitem"]:last-child');
    expect(wrapper.emitted('select')).toEqual([[items[2]]]);
    expect(document.activeElement).toBe(wrapper.get('button').element);
    await wrapper.setProps({ items: [] });
    await wrapper.get('button').trigger('click');
    await flushPromises();
    expect(document.querySelector('[role="menu"]')?.textContent).toBe('暂无操作');
    await wrapper.setProps({ disabled: true });
    expect(document.querySelector('[role="menu"]')).toBeNull();
  });
  it('follows viewport changes, opens above, closes outside, on blur or when clipped, cleans listeners', async () => {
    const remove = vi.spyOn(window, 'removeEventListener');
    const disconnect = vi.fn();
    const observe = vi.fn();
    const unobserve = vi.fn();
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = observe;
        unobserve = unobserve;
        disconnect = disconnect;
      },
    );
    const wrapper = mount(Dropdown, {
      attachTo: document.body,
      props: { items: [{ key: 'x', label: 'X' }] },
    });
    const trigger = wrapper.get('button');
    let top = 100;
    vi.spyOn(trigger.element, 'getBoundingClientRect').mockImplementation(() => rect(top));
    await trigger.trigger('click');
    await flushPromises();
    expect((document.querySelector('[role="menu"]') as HTMLElement).style.top).toBe('148px');
    Object.defineProperty(document.querySelector('[role="menu"]'), 'scrollHeight', { value: 260 });
    top = 700;
    window.dispatchEvent(new Event('resize'));
    await nextTick();
    expect(
      parseFloat((document.querySelector('[role="menu"]') as HTMLElement).style.top),
    ).toBeLessThan(top);
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    await nextTick();
    expect(document.querySelector('[role="menu"]')).toBeNull();
    top = 100;
    await trigger.trigger('click');
    await flushPromises();
    const other = document.createElement('button');
    document.body.append(other);
    other.focus();
    await nextTick();
    expect(document.querySelector('[role="menu"]')).toBeNull();
    await trigger.trigger('click');
    await flushPromises();
    top = -100;
    window.dispatchEvent(new Event('scroll'));
    await nextTick();
    expect(document.querySelector('[role="menu"]')).toBeNull();
    top = 100;
    const container = wrapper.element;
    (container as HTMLElement).style.overflowY = 'hidden';
    vi.spyOn(container, 'getBoundingClientRect').mockReturnValue(rect(400));
    await trigger.trigger('click');
    await flushPromises();
    expect(document.querySelector('[role="menu"]')).toBeNull();
    wrapper.unmount();
    expect(disconnect).toHaveBeenCalled();
    expect(observe).toHaveBeenCalled();
    expect(unobserve).toHaveBeenCalled();
    expect(remove).toHaveBeenCalledWith('scroll', expect.any(Function), true);
  });
});

const nodes: TreeNode[] = [
  {
    key: 'root',
    label: 'Root',
    children: [
      { key: 'a', label: 'Alpha' },
      { key: 'b', label: 'Beta' },
      {
        key: 'locked',
        label: 'Locked',
        disabled: true,
        children: [{ key: 'secret', label: 'Secret' }],
      },
    ],
  },
  { key: 0, label: 'Other' },
];
describe('Tree', () => {
  it('cascades enabled descendants, computes mixed state and preserves unknown/disabled keys', async () => {
    const wrapper = mount(Tree, {
      props: {
        data: nodes,
        checkable: true,
        checkedKeys: ['a', 'secret', 'missing'],
        defaultExpandedKeys: ['root', 'locked'],
      },
    });
    const inputs = wrapper.findAll('input');
    expect(inputs[0].element.indeterminate).toBe(true);
    expect(inputs[3].element.disabled).toBe(true);
    expect(inputs[4].element.disabled).toBe(true);
    await inputs[0].setValue(true);
    expect(wrapper.emitted('update:checkedKeys')?.at(-1)?.[0]).toEqual([
      'secret',
      'missing',
      'root',
      'a',
      'b',
    ]);
    await wrapper.setProps({ checkedKeys: ['root', 'a', 'b', 'secret'] });
    await wrapper.findAll('input')[1].setValue(false);
    expect(wrapper.emitted('check')?.at(-1)?.[0]).toEqual(['secret', 'b']);
    await wrapper.setProps({ checkedKeys: ['root'] });
    await wrapper.findAll('input')[0].setValue(false);
    expect(wrapper.emitted('update:checkedKeys')?.at(-1)).toEqual([[]]);
  });
  it('keeps strict checks independent and selected keys separate', async () => {
    const wrapper = mount(Tree, {
      props: {
        data: nodes,
        checkable: true,
        checkStrictly: true,
        checkedKeys: ['a'],
        defaultExpandedKeys: ['root'],
      },
      slots: { node: ({ node }) => h('b', node.label) },
    });
    await wrapper.findAll('input')[0].setValue(true);
    expect(wrapper.emitted('check')?.at(-1)?.[0]).toEqual(['a', 'root']);
    await wrapper.setProps({ checkedKeys: ['a', 'root'] });
    await wrapper.findAll('input')[0].setValue(false);
    expect(wrapper.emitted('check')?.at(-1)?.[0]).toEqual(['a']);
    await wrapper.findAll('.au-tree__label')[1].trigger('click');
    expect(wrapper.emitted('select')).toEqual([[nodes[0].children![0]]]);
    expect(wrapper.emitted('update:modelValue')).toEqual([['a']]);
    expect(wrapper.findAll('b')).toHaveLength(5);
    expect(wrapper.get('[role="treeitem"]').find('[role="group"]').exists()).toBe(true);
  });
  it('filters descendants with ancestors, retains expansion, and renders empty state', async () => {
    const wrapper = mount(Tree, { props: { data: nodes, filterable: true } });
    await wrapper.get('input').setValue('beta');
    expect(wrapper.findAll('[role="treeitem"]')).toHaveLength(2);
    expect(wrapper.text()).toContain('Root');
    expect(wrapper.text()).toContain('Beta');
    await wrapper.get('input').setValue('unknown');
    expect(wrapper.get('[role="status"]').text()).toBe('暂无节点');
    await wrapper.get('input').setValue('');
    expect(wrapper.findAll('[role="treeitem"]')).toHaveLength(2);
    expect(wrapper.emitted('update:expandedKeys')).toBeUndefined();
  });
  it('respects controlled expansion and disabled branches', async () => {
    const wrapper = mount(Tree, { props: { data: nodes, expandedKeys: [] } });
    await wrapper.get('button').trigger('click');
    expect(wrapper.emitted('update:expandedKeys')).toEqual([[['root']]]);
    expect(wrapper.findAll('[role="treeitem"]')).toHaveLength(2);
    await wrapper.setProps({ expandedKeys: ['root'] });
    await wrapper.findAll('button')[3].trigger('click');
    await wrapper.findAll('.au-tree__label')[3].trigger('click');
    expect(wrapper.emitted('select')).toBeUndefined();
    expect(wrapper.emitted('update:expandedKeys')).toHaveLength(1);
    await wrapper.setProps({ disabled: true });
    await wrapper.get('button').trigger('click');
    expect(wrapper.emitted('update:expandedKeys')).toHaveLength(1);
  });
  it('moves keyboard focus through enabled visible nodes and restores parent navigation', async () => {
    const wrapper = mount(Tree, {
      attachTo: document.body,
      props: { data: nodes, checkable: true },
    });
    const root = wrapper.get('[role="treeitem"]');
    (root.element as HTMLElement).focus();
    await root.trigger('keydown', { key: 'ArrowRight' });
    await root.trigger('keydown', { key: 'ArrowRight' });
    await flushPromises();
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Alpha');
    await key(document.activeElement!, 'ArrowDown');
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Beta');
    await key(document.activeElement!, 'ArrowDown');
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Other');
    await key(document.activeElement!, 'Home');
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Root');
    await key(document.activeElement!, 'End');
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Other');
    await key(document.activeElement!, 'ArrowUp');
    await key(document.activeElement!, 'Enter');
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['b']);
    await key(document.activeElement!, ' ');
    expect(wrapper.emitted('update:checkedKeys')?.at(-1)).toEqual([['b']]);
    await key(document.activeElement!, 'ArrowLeft');
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Root');
    await key(document.activeElement!, 'ArrowLeft');
    expect(wrapper.findAll('[role="treeitem"]')).toHaveLength(2);
    await wrapper.setProps({ checkable: false });
    await root.trigger('keydown', { key: ' ' });
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['root']);
    await root.trigger('keydown', { key: 'Tab' });
  });
});

const transferData = [
  { key: 1, label: 'One' },
  { key: 2, label: 'Two' },
  { key: 3, label: 'Three' },
  { key: 4, label: 'Locked', disabled: true },
];
describe('Transfer and Alert', () => {
  it('moves selected items both ways and retains unknown/disabled right keys', async () => {
    const wrapper = mount(Transfer, {
      props: { data: transferData, modelValue: [2, 4, 'missing'] },
      slots: { item: ({ item }) => h('b', item.label) },
    });
    const panels = wrapper.findAll('.au-transfer__panel');
    await panels[0].findAll('input')[1].setValue(true);
    await wrapper.get('[aria-label="移入已选项"]').trigger('click');
    expect(wrapper.emitted('change')).toEqual([[[2, 4, 'missing', 1], 'right', [1]]]);
    await wrapper.setProps({ modelValue: [2, 4, 'missing', 1] });
    const right = wrapper.findAll('.au-transfer__panel')[1];
    await right.findAll('input')[0].setValue(true);
    await wrapper.get('[aria-label="移回待选项"]').trigger('click');
    expect(wrapper.emitted('change')?.at(-1)).toEqual([[4, 'missing'], 'left', [1, 2]]);
    expect(wrapper.findAll('b')).toHaveLength(4);
  });
  it('filters each side and applies select-all only to visible enabled items', async () => {
    const wrapper = mount(Transfer, { props: { data: transferData, filterable: true } });
    const panel = wrapper.get('.au-transfer__panel');
    await panel.get('input[type="search"]').setValue('one');
    await panel.get<HTMLInputElement>('input[type="checkbox"]').setValue(true);
    await panel.get('input[type="search"]').setValue('');
    expect(panel.get<HTMLInputElement>('input[type="checkbox"]').element.indeterminate).toBe(true);
    await wrapper.get('[aria-label="移入已选项"]').trigger('click');
    expect(wrapper.emitted('update:modelValue')).toEqual([[[1]]]);
    await panel.get('input[type="search"]').setValue('none');
    expect(panel.get('[role="status"]').text()).toBe('暂无数据');
    expect(panel.get<HTMLInputElement>('input[type="checkbox"]').element.disabled).toBe(true);
    await wrapper.setProps({ disabled: true });
    expect(wrapper.findAll('input').every((input) => input.element.disabled)).toBe(true);
    await wrapper.get('[aria-label="移入已选项"]').trigger('click');
    expect(wrapper.emitted('change')).toHaveLength(1);
  });
  it('clears marks for removed or newly disabled data and clears only visible select-all items', async () => {
    const wrapper = mount(Transfer, {
      props: { data: transferData, filterable: true, modelValue: [] as ChoiceValue[] },
    });
    const panel = wrapper.get('.au-transfer__panel');
    await panel.get<HTMLInputElement>('input[type="checkbox"]').setValue(true);
    await panel.get('input[type="search"]').setValue('one');
    await panel.get<HTMLInputElement>('input[type="checkbox"]').setValue(false);
    await wrapper.get('[aria-label="移入已选项"]').trigger('click');
    expect(wrapper.emitted('change')?.at(-1)).toEqual([[2, 3], 'right', [2, 3]]);
    await panel.get('input[type="search"]').setValue('');
    await panel.get<HTMLInputElement>('input[type="checkbox"]').setValue(true);
    await wrapper.setProps({ data: [{ key: 1, label: 'One', disabled: true }] });
    expect(wrapper.get('[aria-label="移入已选项"]').attributes('disabled')).toBeDefined();
  });
  it('alert shows semantic variants and emits close for the parent to remove it', async () => {
    const wrapper = mount(Alert, {
      props: { type: 'error', title: 'Error', description: 'Try again', closable: true },
    });
    expect(wrapper.attributes('role')).toBe('alert');
    await wrapper.get('button').trigger('click');
    expect(wrapper.emitted('close')).toEqual([[]]);
    expect(wrapper.exists()).toBe(true);
    await wrapper.setProps({ type: 'success', showIcon: false });
    expect(wrapper.find('svg').exists()).toBe(false);
    expect(wrapper.attributes('role')).toBe('status');
    const custom = mount(Alert, {
      slots: {
        title: 'Custom title',
        default: 'Custom content',
        action: () => h('button', 'Retry'),
      },
    });
    expect(custom.text()).toContain('Custom title');
    expect(custom.text()).toContain('Custom content');
    expect(custom.get('.au-alert__action button').text()).toBe('Retry');
    const empty = mount(Alert);
    expect(empty.find('.au-alert__title').exists()).toBe(false);
    const warning = mount(Alert, { props: { type: 'warning' } });
    expect(warning.attributes('role')).toBe('alert');
    const success = mount(Alert, { props: { type: 'success' } });
    expect(success.get('path').attributes('d')).toContain('m8');
  });
});
