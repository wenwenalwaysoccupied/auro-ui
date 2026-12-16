import { afterEach, describe, expect, it, vi } from 'vitest';
import { mount, enableAutoUnmount } from '@vue/test-utils';
import { h, nextTick } from 'vue';
import { Input, Modal, Menu, Carousel, QueryTable, Table, type InputInstance } from '../src/index';

enableAutoUnmount(afterEach);
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const rows = [
  { id: 1, score: 9 },
  { id: 2, score: 1 },
  { id: 3, score: 4 },
  { id: 4, score: 2 },
];
const columns = [{ key: 'score', title: 'Score', sortable: true }];
const slides = [
  { key: 'a', title: 'A' },
  { key: 'b', title: 'B' },
  { key: 'c', title: 'C' },
];

describe('Input editing contract', () => {
  it('commits composed Chinese text once and ignores intermediate input', async () => {
    const wrapper = mount(Input);
    const input = wrapper.find('input');
    await input.trigger('compositionstart');
    input.element.value = 'pin';
    await input.trigger('input', { isComposing: true });
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    input.element.value = '中文';
    await input.trigger('compositionend');
    await input.trigger('input');
    expect(wrapper.emitted('update:modelValue')).toEqual([['中文']]);
    input.element.value = '中文a';
    await input.trigger('input');
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['中文a']);
  });
  it.each([{ disabled: true }, { readonly: true }])(
    'never clears or mutates a non-editable field %j',
    async (props) => {
      const wrapper = mount(Input, { props: { ...props, modelValue: 'Kept', clearable: true } });
      expect(wrapper.find('.au-input-clear').exists()).toBe(false);
      await wrapper.find('input').trigger('input');
      await wrapper.find('input').trigger('change');
      expect(wrapper.emitted('update:modelValue')).toBeUndefined();
      expect(wrapper.emitted('change')).toBeUndefined();
    },
  );
  it('merges descriptions, exposes focus/select, and restores input focus on clear', async () => {
    const wrapper = mount(Input, {
      attachTo: document.body,
      attrs: { 'aria-describedby': 'hint', maxlength: 10 },
      props: { modelValue: 'Auro', error: 'Invalid', clearable: true },
    });
    expect(wrapper.find('input').attributes('aria-describedby')).toBe(
      `hint ${wrapper.find('[role="alert"]').attributes('id')}`,
    );
    expect(wrapper.find('input').attributes('maxlength')).toBe('10');
    const instance = wrapper.vm as unknown as InputInstance;
    instance.focus();
    expect(document.activeElement).toBe(wrapper.find('input').element);
    instance.select();
    expect(wrapper.find('input').element.selectionEnd).toBe(4);
    instance.blur();
    expect(wrapper.emitted('blur')).toHaveLength(1);
    await wrapper.find('button').trigger('click');
    expect(wrapper.emitted('clear')).toHaveLength(1);
    expect(document.activeElement).toBe(wrapper.find('input').element);
    expect(wrapper.emitted('focus')).toHaveLength(2);
    wrapper.unmount();
  });
});

describe('Modal layer ownership', () => {
  it('only dismisses the top layer and returns focus into the remaining dialog', async () => {
    document.body.style.overflow = 'clip';
    const parent = mount(Modal, {
      attachTo: document.body,
      props: { modelValue: true },
      slots: { default: () => h('button', { id: 'nested-trigger' }, 'Open child') },
    });
    await nextTick();
    const trigger = document.querySelector<HTMLButtonElement>('#nested-trigger')!;
    trigger.focus();
    const child = mount(Modal, { attachTo: document.body, props: { modelValue: true } });
    await nextTick();
    await nextTick();
    const dialogs = document.querySelectorAll<HTMLElement>('.au-modal');
    expect(dialogs[0].hasAttribute('inert')).toBe(true);
    document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
    );
    expect(child.emitted('close')).toHaveLength(1);
    expect(parent.emitted('close')).toBeUndefined();
    await child.setProps({ modelValue: false });
    expect(document.activeElement).toBe(trigger);
    expect(dialogs[0].hasAttribute('inert')).toBe(false);
    expect(document.body.style.overflow).toBe('hidden');
    child.unmount();
    parent.unmount();
    expect(document.body.style.overflow).toBe('clip');
    document.body.style.overflow = '';
  });
  it('enforces escape policy, guards pending confirmation and contains external focus', async () => {
    const outside = document.createElement('button');
    document.body.append(outside);
    const wrapper = mount(Modal, {
      attachTo: document.body,
      props: { modelValue: true, closeOnEscape: false, confirmLoading: true },
    });
    await nextTick();
    const dialog = document.querySelector<HTMLElement>('.au-modal')!;
    outside.focus();
    expect(document.activeElement).toBe(dialog);
    document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', cancelable: true, bubbles: true }),
    );
    expect(wrapper.emitted('close')).toBeUndefined();
    dialog.querySelector<HTMLButtonElement>('.au-button--primary')!.click();
    expect(wrapper.emitted('confirm')).toBeUndefined();
    await wrapper.setProps({ confirmLoading: false });
    dialog.querySelector<HTMLButtonElement>('.au-button--primary')!.click();
    expect(wrapper.emitted('confirm')).toHaveLength(1);
    wrapper.unmount();
    outside.remove();
  });
  it('restores the original trigger when a lower controlled dialog closes before its child', async () => {
    const trigger = document.createElement('button');
    document.body.append(trigger);
    trigger.focus();
    const parent = mount(Modal, {
      attachTo: document.body,
      props: { modelValue: true },
      slots: { default: () => h('button', { id: 'inner-open' }, 'Child') },
    });
    await nextTick();
    document.querySelector<HTMLButtonElement>('#inner-open')!.focus();
    const child = mount(Modal, { attachTo: document.body, props: { modelValue: true } });
    await nextTick();
    await parent.setProps({ modelValue: false });
    await child.setProps({ modelValue: false });
    expect(document.activeElement).toBe(trigger);
    parent.unmount();
    child.unmount();
    trigger.remove();
  });
  it('handles a lower dialog disappearing before its child without leaking the scroll lock', async () => {
    const first = mount(Modal, { attachTo: document.body, props: { modelValue: true } });
    await nextTick();
    const second = mount(Modal, { attachTo: document.body, props: { modelValue: true } });
    await nextTick();
    const top = document.querySelectorAll<HTMLElement>('.au-modal')[1];
    first.unmount();
    expect(document.activeElement).toBe(top);
    expect(document.body.style.overflow).toBe('hidden');
    second.unmount();
    expect(document.body.style.overflow).not.toBe('hidden');
  });
});

describe('Menu navigation', () => {
  const items = [
    { key: 'home', label: 'Home' },
    {
      key: 'group',
      label: 'Group',
      children: [
        { key: 'blocked', label: 'Blocked', disabled: true },
        { key: 'child', label: 'Child' },
      ],
    },
    { key: 'disabled', label: 'Disabled', disabled: true },
  ];
  it('opens the selected ancestors and navigates the visible hierarchy while skipping disabled entries', async () => {
    const wrapper = mount(Menu, { attachTo: document.body, props: { items, modelValue: 'child' } });
    expect(wrapper.find('.au-menu__children').exists()).toBe(true);
    const buttons = wrapper.findAll('button');
    await buttons[1].trigger('keydown', { key: 'ArrowRight' });
    expect(document.activeElement?.textContent).toBe('Child');
    await buttons[3].trigger('keydown', { key: 'ArrowLeft' });
    expect(document.activeElement?.textContent).toContain('Group');
    await buttons[1].trigger('keydown', { key: 'ArrowLeft' });
    expect(wrapper.find('.au-menu__children').exists()).toBe(false);
    await buttons[0].trigger('keydown', { key: 'End' });
    expect(document.activeElement?.textContent).toContain('Group');
  });
  it('respects controlled expanded keys until the parent updates them', async () => {
    const wrapper = mount(Menu, { props: { items, expandedKeys: [] } });
    await wrapper.findAll('button')[1].trigger('click');
    expect(wrapper.emitted('update:expandedKeys')?.[0]).toEqual([['group']]);
    expect(wrapper.find('.au-menu__children').exists()).toBe(false);
    await wrapper.setProps({ expandedKeys: ['group'] });
    expect(wrapper.find('.au-menu__children').exists()).toBe(true);
  });
});

describe('Table sorting and pagination', () => {
  it('cycles ascending, descending and original ordering without mutating input data', async () => {
    const data = [{ id: 0, score: null }, ...rows];
    const wrapper = mount(Table, { props: { data, columns } });
    const sort = wrapper.find('th button');
    expect(sort.findAll('svg path')).toHaveLength(2);
    expect(sort.findAll('.au-table__sort-active')).toHaveLength(0);
    await sort.trigger('click');
    expect(wrapper.find('th').attributes('aria-sort')).toBe('ascending');
    expect(sort.findAll('path')[0].classes()).toContain('au-table__sort-active');
    expect(sort.findAll('path')[1].classes()).not.toContain('au-table__sort-active');
    expect(wrapper.find('tbody tr').text()).toBe('1');
    expect(wrapper.findAll('tbody tr').at(-1)!.text()).toBe('');
    await sort.trigger('click');
    expect(wrapper.find('th').attributes('aria-sort')).toBe('descending');
    expect(sort.findAll('path')[1].classes()).toContain('au-table__sort-active');
    expect(sort.findAll('path')[0].classes()).not.toContain('au-table__sort-active');
    expect(wrapper.find('tbody tr').text()).toBe('9');
    await sort.trigger('click');
    expect(wrapper.find('tbody tr').text()).toBe('');
    expect(wrapper.find('th').attributes('aria-sort')).toBe('none');
    expect(sort.findAll('.au-table__sort-active')).toHaveLength(0);
    expect(wrapper.emitted('sortChange')?.at(-1)).toEqual([null]);
    expect(data[0].score).toBeNull();
  });
  it('supports custom comparators and controlled sort', async () => {
    const wrapper = mount(Table, {
      props: {
        columns: [{ ...columns[0], compare: (a, b) => Number(b.score) - Number(a.score) }],
        data: rows,
        sort: { key: 'score', direction: 'ascending' },
        rowKey: (row) => String(row.id),
      },
    });
    expect(wrapper.find('tbody tr').text()).toBe('9');
    await wrapper.find('th button').trigger('click');
    expect(wrapper.find('tbody tr').text()).toBe('9');
    expect(wrapper.emitted('update:sort')?.[0]).toEqual([
      { key: 'score', direction: 'descending' },
    ]);
  });
  it('sorts the entire local collection before slicing pages and resets the page on sort', async () => {
    const wrapper = mount(QueryTable, { props: { columns, data: rows, pageSize: 2 } });
    await wrapper.findAll('button').at(-1)!.trigger('click');
    await wrapper.find('th button').trigger('click');
    expect(wrapper.find('tbody').text()).toBe('12');
    expect(wrapper.text()).toContain('1 / 2');
    await wrapper.findAll('button').at(-1)!.trigger('click');
    expect(wrapper.find('tbody').text()).toBe('49');
    expect(wrapper.emitted('change')?.[1]).toEqual([
      { keyword: '', page: 1, pageSize: 2, sort: { key: 'score', direction: 'ascending' } },
    ]);
  });
  it('clamps invalid page sizes and keeps a corrected page when data grows again', async () => {
    const wrapper = mount(QueryTable, { props: { columns, data: rows, pageSize: 1 } });
    await wrapper.findAll('button').at(-1)!.trigger('click');
    await wrapper.findAll('button').at(-1)!.trigger('click');
    await wrapper.setProps({ data: rows.slice(0, 1) });
    expect(wrapper.text()).toContain('1 / 1');
    await wrapper.setProps({ data: rows });
    expect(wrapper.text()).toContain('1 / 4');
    await wrapper.setProps({ pageSize: NaN });
    expect(wrapper.findAll('tbody tr')).toHaveLength(4);
  });
  it('delegates remote search, sorting and pagination without filtering the supplied page', async () => {
    const wrapper = mount(QueryTable, {
      props: { columns, data: rows.slice(0, 2), remote: true, total: 100, pageSize: 2 },
    });
    await wrapper.find('input').setValue(' remote ');
    await wrapper.find('form').trigger('submit');
    expect(wrapper.findAll('tbody tr')).toHaveLength(2);
    expect(wrapper.text()).toContain('共 100 条');
    await wrapper.findAll('button').at(-1)!.trigger('click');
    expect(wrapper.emitted('change')?.at(-1)).toEqual([
      { keyword: 'remote', page: 2, pageSize: 2, sort: null },
    ]);
    await wrapper.setProps({ loading: true });
    const count = wrapper.emitted('change')!.length;
    await wrapper.find('form').trigger('submit');
    expect(wrapper.emitted('change')).toHaveLength(count);
  });
});

describe('Carousel lifecycle', () => {
  it('keeps focus and pointer pause reasons independent and cleans the timer on unmount', async () => {
    vi.useFakeTimers();
    const wrapper = mount(Carousel, {
      attachTo: document.body,
      props: { items: slides, autoplay: true, interval: 100 },
    });
    await wrapper.trigger('mouseenter');
    await wrapper.trigger('focusin');
    await wrapper.trigger('mouseleave');
    await vi.advanceTimersByTimeAsync(200);
    expect(wrapper.emitted('change')).toBeUndefined();
    await wrapper.trigger('focusout', { relatedTarget: null });
    await vi.advanceTimersByTimeAsync(100);
    expect(wrapper.emitted('change')?.[0]).toEqual([1]);
    wrapper.unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
  it('does not autoplay with one item and supports arbitrary wrapped imperative indexes', async () => {
    vi.useFakeTimers();
    const wrapper = mount(Carousel, { props: { items: slides.slice(0, 1), autoplay: true } });
    expect(vi.getTimerCount()).toBe(0);
    await wrapper.setProps({ items: slides });
    const instance = wrapper.vm as unknown as { goTo: (index: number) => void };
    instance.goTo(-7);
    await nextTick();
    expect(wrapper.emitted('change')?.[0]).toEqual([2]);
    instance.goTo(NaN);
    expect(wrapper.emitted('change')).toHaveLength(1);
  });
  it('honors reduced motion and background visibility changes', async () => {
    vi.useFakeTimers();
    let change: (() => void) | undefined;
    const media = {
      matches: true,
      addEventListener: vi.fn((_name, callback) => {
        change = callback;
      }),
      removeEventListener: vi.fn(),
    };
    vi.stubGlobal('matchMedia', () => media);
    const wrapper = mount(Carousel, { props: { items: slides, autoplay: true, interval: 100 } });
    await vi.advanceTimersByTimeAsync(200);
    expect(wrapper.emitted('change')).toBeUndefined();
    media.matches = false;
    change?.();
    await nextTick();
    await vi.advanceTimersByTimeAsync(100);
    expect(wrapper.emitted('change')).toHaveLength(1);
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    document.dispatchEvent(new Event('visibilitychange'));
    await nextTick();
    await vi.advanceTimersByTimeAsync(300);
    expect(wrapper.emitted('change')).toHaveLength(1);
    wrapper.unmount();
    expect(media.removeEventListener).toHaveBeenCalled();
  });
  it('emits controlled indexes and does not intercept editing keys in custom slides', async () => {
    const wrapper = mount(Carousel, {
      props: { items: slides, modelValue: 0 },
      slots: { default: () => h('input') },
    });
    await wrapper.find('input').trigger('keydown', { key: 'ArrowRight' });
    expect(wrapper.emitted('change')).toBeUndefined();
    await wrapper.find('[aria-label="下一张"]').trigger('click');
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([1]);
    expect(wrapper.text()).toContain('1 / 3');
    await wrapper.setProps({ modelValue: 1 });
    expect(wrapper.text()).toContain('2 / 3');
  });
});

describe('Carousel controls and slide content', () => {
  it('keeps inactive content out of keyboard focus and synchronizes indicators', async () => {
    const wrapper = mount(Carousel, {
      props: { items: slides, loop: false },
      slots: { default: ({ item }: { item: { title: string } }) => h('button', {}, item.title) },
    });
    expect(wrapper.findAll('.au-carousel__slide[inert]')).toHaveLength(2);
    await wrapper.find('[aria-label^="第 3 张"]').trigger('click');
    expect(wrapper.find('[aria-current="true"]').attributes('aria-label')).toMatch(/^第 3 张/);
    expect(wrapper.find('.au-carousel__slide--active button').text()).toBe(slides[2].title);
    expect(wrapper.findAll('.au-carousel__slide[inert]')).toHaveLength(2);
    expect(wrapper.find('[aria-label="下一张"]').attributes('disabled')).toBeDefined();
    await wrapper.trigger('keydown', { key: 'Home' });
    expect(wrapper.find('[aria-label="上一张"]').attributes('disabled')).toBeDefined();
    await wrapper.trigger('keydown', { key: 'End' });
    expect(wrapper.find('.au-carousel__counter').text()).toBe('3 / 3');
  });
  it('stops autoplay at the end without looping and respects manual pause', async () => {
    vi.useFakeTimers();
    const wrapper = mount(Carousel, {
      props: { items: slides, loop: false, autoplay: true, interval: 100 },
    });
    const instance = wrapper.vm as unknown as { pause: () => void; play: () => void };
    instance.pause();
    await nextTick();
    await vi.advanceTimersByTimeAsync(200);
    expect(wrapper.emitted('change')).toBeUndefined();
    instance.play();
    await nextTick();
    await vi.advanceTimersByTimeAsync(300);
    expect(wrapper.emitted('change')).toEqual([[1], [2]]);
    expect(vi.getTimerCount()).toBe(0);
    wrapper.unmount();
  });
  it('swipes horizontally and ignores vertical gestures, cancelled gestures and editing targets', async () => {
    const wrapper = mount(Carousel, {
      props: { items: slides },
      slots: { default: () => h('input') },
    });
    const viewport = wrapper.find('.au-carousel__viewport');
    await viewport.trigger('pointerdown', {
      pointerId: 1,
      pointerType: 'touch',
      clientX: 200,
      clientY: 20,
    });
    await viewport.trigger('pointerup', {
      pointerId: 1,
      pointerType: 'touch',
      clientX: 100,
      clientY: 25,
    });
    expect(wrapper.emitted('change')).toEqual([[1]]);
    await viewport.trigger('pointerdown', {
      pointerId: 2,
      pointerType: 'touch',
      clientX: 200,
      clientY: 20,
    });
    await viewport.trigger('pointerup', {
      pointerId: 2,
      pointerType: 'touch',
      clientX: 190,
      clientY: 200,
    });
    await viewport.trigger('pointerdown', {
      pointerId: 3,
      pointerType: 'touch',
      clientX: 200,
      clientY: 20,
    });
    await viewport.trigger('pointercancel');
    await viewport.trigger('pointerup', {
      pointerId: 3,
      pointerType: 'touch',
      clientX: 100,
      clientY: 20,
    });
    await wrapper
      .find('input')
      .trigger('pointerdown', { pointerId: 4, pointerType: 'touch', clientX: 200, clientY: 20 });
    await viewport.trigger('pointerup', {
      pointerId: 4,
      pointerType: 'touch',
      clientX: 100,
      clientY: 20,
    });
    expect(wrapper.emitted('change')).toEqual([[1]]);
  });
  it('uses an adjacent slide at wrap boundaries and resets after its transition', async () => {
    const wrapper = mount(Carousel, { props: { items: slides } });
    await wrapper.find('[aria-label="上一张"]').trigger('click');
    expect(wrapper.find('.au-carousel__track').attributes('style')).toContain('translate3d(0%');
    await wrapper
      .find('.au-carousel__track')
      .trigger('transitionend', { propertyName: 'transform' });
    expect(wrapper.find('.au-carousel__track').attributes('style')).toContain('translate3d(-300%');
    expect(wrapper.find('.au-carousel__counter').text()).toBe('3 / 3');
    await wrapper.find('[aria-label="下一张"]').trigger('click');
    expect(wrapper.find('.au-carousel__track').attributes('style')).toContain('translate3d(-400%');
    await wrapper
      .find('.au-carousel__track')
      .trigger('transitionend', { propertyName: 'transform' });
    expect(wrapper.find('.au-carousel__track').attributes('style')).toContain('translate3d(-100%');
  });
});
