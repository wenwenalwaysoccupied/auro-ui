/* eslint-disable vue/one-component-per-file -- Controlled test fixtures share this test file. */
import { afterEach, describe, expect, it } from 'vitest';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import { defineComponent, h, ref } from 'vue';
import { Pagination } from '../src/components/pagination';
import { Breadcrumb } from '../src/components/breadcrumb';
import { Collapse, type CollapseKey } from '../src/components/collapse';

enableAutoUnmount(afterEach);
const pagination = (props: Record<string, unknown> = {}, initial = 1) => {
  const page = ref(initial);
  const wrapper = mount(
    defineComponent({
      setup: () => () =>
        h(Pagination, {
          total: 200,
          ...props,
          modelValue: page.value,
          'onUpdate:modelValue': (next: number) => {
            page.value = next;
          },
        }),
    }),
  );
  return { component: wrapper.findComponent(Pagination), page };
};
const collapse = (props: Record<string, unknown> = {}, initial: CollapseKey[] = ['a']) => {
  const keys = ref(initial);
  const wrapper = mount(
    defineComponent({
      setup: () => () =>
        h(Collapse, {
          items: [
            { key: 'a', title: 'A', content: 'Content A' },
            { key: 'b', title: 'B', content: 'Content B' },
            { key: 'c', title: 'C', content: 'Content C', disabled: true },
          ],
          ...props,
          modelValue: keys.value,
          'onUpdate:modelValue': (next: CollapseKey[]) => {
            keys.value = next;
          },
        }),
    }),
    { attachTo: document.body },
  );
  return { component: wrapper.findComponent(Collapse), keys };
};

describe('Pagination', () => {
  it('navigates, emits the page size and prevents duplicate events at boundaries', async () => {
    const { component, page } = pagination({ pageSize: 20 });
    const previous = component.get('[aria-label="上一页"]');
    expect(previous.attributes('disabled')).toBeDefined();
    await previous.trigger('click');
    expect(component.emitted('change')).toBeUndefined();
    await component.get('[aria-label="下一页"]').trigger('click');
    expect(page.value).toBe(2);
    expect(component.emitted('change')).toEqual([[{ page: 2, pageSize: 20 }]]);
    expect(component.get('[aria-current="page"]').text()).toBe('2');
    await component.get('[aria-label="第 2 页"]').trigger('click');
    expect(component.emitted('change')).toHaveLength(1);
    await component.get('[aria-label="第 10 页"]').trigger('click');
    expect(component.get('[aria-label="下一页"]').attributes('disabled')).toBeDefined();
    await previous.trigger('click');
    expect(page.value).toBe(9);
  });

  it('renders a bounded page window for huge totals and includes adjacent gaps correctly', async () => {
    const component = mount(Pagination, { props: { total: 1000000000, modelValue: 50000000 } });
    expect(component.findAll('button').length).toBeLessThanOrEqual(11);
    expect(component.findAll('.au-pagination__ellipsis')).toHaveLength(2);
    expect(component.find('[aria-label="第 1 页"]').exists()).toBe(true);
    expect(component.find('[aria-label="第 100000000 页"]').exists()).toBe(true);
    await component.setProps({ total: 80, modelValue: 4 });
    const pages = component
      .findAll('button[aria-label^="第 "]')
      .map((button) => Number(button.text()));
    expect(pages).toEqual([1, 2, 3, 4, 5, 8]);
    expect(component.findAll('.au-pagination__ellipsis')).toHaveLength(1);
    await component.setProps({ total: 30 });
    expect(component.findAll('button[aria-label^="第 "]')).toHaveLength(3);
  });

  it('handles invalid numeric props and empty totals without rewriting external values', async () => {
    const component = mount(Pagination, {
      props: { modelValue: NaN, pageSize: Infinity, total: -20, showTotal: true },
    });
    expect(component.get('[aria-current="page"]').text()).toBe('1');
    expect(component.text()).toContain('共 0 条');
    expect(
      component.findAll('button').filter((button) => button.attributes('disabled') !== undefined),
    ).toHaveLength(2);
    await component.setProps({ total: 100, modelValue: 500 });
    expect(component.get('[aria-current="page"]').text()).toBe('10');
    expect(component.emitted('change')).toBeUndefined();
    expect(component.emitted('update:modelValue')).toBeUndefined();
    await component.setProps({ total: Infinity, pageSize: 0 });
    expect(component.get('[aria-current="page"]').text()).toBe('1');
    await component.setProps({ total: 12.9, pageSize: 2.9, modelValue: 2.9 });
    expect(component.get('[aria-current="page"]').text()).toBe('2');
    expect(component.find('[aria-label="第 6 页"]').exists()).toBe(true);
  });

  it('accepts integer jump requests, clamps them and ignores invalid or composing input', async () => {
    const { component, page } = pagination({ showJumper: true });
    const input = component.get('input');
    await input.setValue(' 12 ');
    await input.trigger('keydown', { key: 'Enter', isComposing: true });
    expect(page.value).toBe(1);
    await input.trigger('keydown', { key: 'Enter' });
    expect(page.value).toBe(12);
    expect(input.element.value).toBe('');
    for (const value of ['-1', 'abc', '2.5', '1e2', '999999999999999999999', '']) {
      await input.setValue(value);
      await component.get('.au-pagination__jumper button').trigger('click');
      expect(page.value).toBe(12);
    }
    await input.setValue('999');
    await input.trigger('keydown', { key: 'Enter' });
    expect(page.value).toBe(20);
    await input.setValue('0');
    await component.get('.au-pagination__jumper button').trigger('click');
    expect(page.value).toBe(1);
  });

  it('disables all controls and offers a simple layout', async () => {
    const { component, page } = pagination({ simple: true, showJumper: true, disabled: true });
    expect(component.text()).toContain('1 / 20');
    expect(component.find('[aria-current]').exists()).toBe(false);
    expect(
      component.findAll('button').every((button) => button.attributes('disabled') !== undefined),
    ).toBe(true);
    await component.get('input').setValue('4');
    await component.get('input').trigger('keydown', { key: 'Enter' });
    expect(page.value).toBe(1);
    expect(component.emitted('change')).toBeUndefined();
  });
});

describe('Breadcrumb', () => {
  const items = [
    { key: 'home', label: '首页', href: '#/' },
    { key: 'disabled', label: '禁用页面', href: '#/disabled', disabled: true },
    { key: 'list', label: '列表' },
    { key: 'current', label: '当前页', href: '#/current' },
  ];
  it('preserves links, emits selection and marks the current page as text', async () => {
    const wrapper = mount(Breadcrumb, { props: { items, label: '页面层级' } });
    expect(wrapper.attributes('aria-label')).toBe('页面层级');
    expect(wrapper.findAll('a')).toHaveLength(1);
    expect(wrapper.get('a').attributes('href')).toBe('#/');
    expect(wrapper.get('[aria-current="page"]').element.tagName).toBe('SPAN');
    expect(wrapper.get('[aria-current="page"]').text()).toBe('当前页');
    expect(wrapper.get('[aria-disabled="true"]').text()).toBe('禁用页面');
    await wrapper.get('a').trigger('click');
    expect(wrapper.emitted('select')?.[0]?.[0]).toEqual(items[0]);
    await wrapper.get('button').trigger('click');
    expect(wrapper.emitted('select')?.[1]?.[0]).toEqual(items[2]);
    await wrapper.get('[aria-current]').trigger('click');
    await wrapper.get('[aria-disabled]').trigger('click');
    expect(wrapper.emitted('select')).toHaveLength(2);
    expect(wrapper.findAll('.au-breadcrumb__separator')).toHaveLength(3);
  });
  it('supports custom content and separators and empty lists', () => {
    const wrapper = mount(Breadcrumb, {
      props: { items },
      slots: {
        item: ({ item, current }) => h('strong', {}, `${item.label}:${current}`),
        separator: () => h('span', {}, '/'),
      },
    });
    expect(wrapper.get('[aria-current] strong').text()).toBe('当前页:true');
    expect(wrapper.find('svg').exists()).toBe(false);
    expect(mount(Breadcrumb).findAll('li')).toHaveLength(0);
  });
});

describe('Collapse', () => {
  it('opens multiple panels, closes them and associates panels with triggers', async () => {
    const { component, keys } = collapse();
    const buttons = component.findAll('button');
    expect(buttons[0].attributes('aria-expanded')).toBe('true');
    const panels = component.findAll('.au-collapse__panel');
    expect(panels[0].attributes('hidden')).toBeUndefined();
    expect(panels[1].attributes('hidden')).toBeDefined();
    expect(panels[0].attributes('aria-labelledby')).toBe(buttons[0].attributes('id'));
    expect(buttons[0].attributes('aria-controls')).toBe(panels[0].attributes('id'));
    await buttons[1].trigger('click');
    expect(keys.value).toEqual(['a', 'b']);
    await buttons[0].trigger('click');
    expect(keys.value).toEqual(['b']);
    await buttons[2].trigger('click');
    expect(keys.value).toEqual(['b']);
    expect(component.emitted('change')).toEqual([[['a', 'b']], [['b']]]);
  });

  it('supports accordion mode and ignores stale or duplicate external keys', async () => {
    const { component, keys } = collapse({ accordion: true }, ['unknown', 'a', 'a', 'b']);
    expect(component.findAll('[aria-expanded="true"]')).toHaveLength(1);
    expect(component.emitted('change')).toBeUndefined();
    await component.findAll('button')[1].trigger('click');
    expect(keys.value).toEqual(['b']);
    await component.findAll('button')[1].trigger('click');
    expect(keys.value).toEqual([]);
    keys.value = ['a'];
    await component.vm.$nextTick();
    expect(component.findAll('button')[0].attributes('aria-expanded')).toBe('true');
  });

  it('keeps disabled panels in their external state and distinguishes numeric keys', async () => {
    const { component, keys } = collapse({ disabled: true }, ['a', 'c']);
    expect(component.findAll('[aria-expanded="true"]')).toHaveLength(2);
    expect(
      component.findAll('button').every((button) => button.attributes('disabled') !== undefined),
    ).toBe(true);
    await component.findAll('button')[0].trigger('click');
    expect(keys.value).toEqual(['a', 'c']);
    const numeric = mount(Collapse, {
      props: {
        items: [
          { key: 1, title: 'Numeric' },
          { key: '1', title: 'String' },
        ],
        modelValue: [1],
      },
    });
    expect(numeric.findAll('button').map((button) => button.attributes('aria-expanded'))).toEqual([
      'true',
      'false',
    ]);
    expect(numeric.findAll('button')[0].attributes('id')).not.toBe(
      numeric.findAll('button')[1].attributes('id'),
    );
    expect(mount(Collapse).findAll('button')).toHaveLength(0);
  });

  it('moves keyboard focus without toggling and skips disabled titles', async () => {
    const { component, keys } = collapse();
    const [first, second] = component.findAll('button');
    first.element.focus();
    await first.trigger('keydown', { key: 'ArrowUp' });
    expect(document.activeElement).toBe(second.element);
    await second.trigger('keydown', { key: 'ArrowDown' });
    expect(document.activeElement).toBe(first.element);
    await first.trigger('keydown', { key: 'End' });
    expect(document.activeElement).toBe(second.element);
    await second.trigger('keydown', { key: 'Home' });
    expect(document.activeElement).toBe(first.element);
    await first.trigger('keydown', { key: 'Tab' });
    await first.trigger('keydown', { key: 'End', ctrlKey: true });
    expect(document.activeElement).toBe(first.element);
    expect(keys.value).toEqual(['a']);
    expect(component.emitted('change')).toBeUndefined();
  });

  it('retains mounted content and scopes navigation to each nested collapse', async () => {
    const wrapper = mount(Collapse, {
      props: { items: [{ key: 'outer', title: 'Outer' }], modelValue: ['outer'] },
      slots: {
        title: ({ item, expanded }) => `${item.title}:${expanded}`,
        content: () =>
          h('div', {}, [
            h('input', { defaultValue: 'keep' }),
            h(Collapse, { items: [{ key: 'inner', title: 'Inner' }] }),
          ]),
      },
      attachTo: document.body,
    });
    const field = wrapper.get('input');
    field.element.value = 'retained';
    await wrapper.setProps({ modelValue: [] });
    expect(field.element.value).toBe('retained');
    expect(wrapper.get('.au-collapse__panel').attributes('hidden')).toBeDefined();
    await wrapper.setProps({ modelValue: ['outer'] });
    const outer = wrapper.findAll('button')[0];
    outer.element.focus();
    await outer.trigger('keydown', { key: 'End' });
    expect(document.activeElement).toBe(outer.element);
    expect(wrapper.findAll('button')[1].text()).toBe('Inner');
    expect(field.element.value).toBe('retained');
  });
});
