import { afterEach, describe, expect, it } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { DateCalendar } from '../src/internal/date-calendar';

enableAutoUnmount(afterEach);
afterEach(() => {
  document.body.innerHTML = '';
});
const calendar = (props: Record<string, unknown> = {}) =>
  mount(DateCalendar, {
    props: { today: '2026-12-19', label: '选择开始日期', ...props },
    attachTo: document.body,
  });

describe('date calendar', () => {
  it('renders SVG month navigation, selected date and range, and emits date-only values', async () => {
    const wrapper = calendar({ value: '2026-12-08', range: ['2026-12-08', '2026-12-19'] });
    expect(wrapper.findAll('.au-date-range-picker__month-nav svg')).toHaveLength(2);
    expect(wrapper.get('[aria-selected="true"] button').attributes('aria-label')).toBe(
      '2026-12-08',
    );
    expect(wrapper.findAll('.au-date-range-picker__in-range')).toHaveLength(12);
    await wrapper.get('[aria-label="上个月"]').trigger('click');
    expect(wrapper.get('strong').text()).toBe('2026年 11月');
    await wrapper.get('[aria-label="2026-11-20"]').trigger('click');
    expect(wrapper.emitted('select')).toEqual([['2026-11-20']]);
    await wrapper.get('.au-date-range-picker__today').trigger('click');
    expect(wrapper.emitted('select')?.[1]).toEqual(['2026-12-19']);
  });
  it('moves keyboard focus across months and preserves leap dates when changing years', async () => {
    const wrapper = calendar({ value: '2024-02-29' });
    await wrapper
      .get('[aria-label="2024-02-29"]')
      .trigger('keydown', { key: 'PageDown', shiftKey: true });
    await flushPromises();
    expect(document.activeElement?.getAttribute('aria-label')).toBe('2025-02-28');
    await wrapper.get('[aria-label="2025-02-28"]').trigger('keydown', { key: 'ArrowRight' });
    await flushPromises();
    expect(document.activeElement?.getAttribute('aria-label')).toBe('2025-03-01');
    expect(wrapper.findAll('button[tabindex="0"]')).toHaveLength(1);
  });
  it('disables out-of-range dates and month navigation at boundaries', async () => {
    const wrapper = calendar({ min: '2026-12-10', max: '2026-12-20' });
    expect(wrapper.get('[aria-label="上个月"]').attributes('disabled')).toBeDefined();
    expect(wrapper.get('[aria-label="下个月"]').attributes('disabled')).toBeDefined();
    expect(wrapper.get('[aria-label="2026-12-09"]').attributes('disabled')).toBeDefined();
    await wrapper.get('[aria-label="2026-12-10"]').trigger('keydown', { key: 'ArrowLeft' });
    await flushPromises();
    expect(document.activeElement?.getAttribute('aria-label')).toBe('2026-12-10');
    await wrapper.setProps({ min: '0001-01-01', max: '0001-01-31', value: '0001-01-01' });
    expect(wrapper.get('strong').text()).toBe('1年 1月');
    expect(wrapper.get('[aria-label="上个月"]').attributes('disabled')).toBeDefined();
  });
});
