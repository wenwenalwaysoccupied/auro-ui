import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, mount, flushPromises } from '@vue/test-utils';
import { DateRangePicker, type DateRange } from '../src/components/date-range-picker';
import { parseDate, rangeError, rangeDays, resolveDateRange } from '../src/internal/date-range';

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
const mountRange = (props: Record<string, unknown> = {}) =>
  mount(DateRangePicker, { props: { today: '2026-12-19', ...props }, attachTo: document.body });
const open = async (wrapper: ReturnType<typeof mountRange>) => {
  await wrapper.get('.au-date-range-picker__trigger').trigger('click');
  await flushPromises();
};
const panel = () => document.querySelector<HTMLElement>('.au-date-range-picker__panel')!;
const action = async (text: string) => {
  const button = Array.from(panel().querySelectorAll('button')).find(
    (element) => element.textContent === text,
  )!;
  button.click();
  await flushPromises();
};
const enter = async (value: string) => {
  const input = panel().querySelector<HTMLInputElement>('input[type="text"]')!;
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  await flushPromises();
  return input;
};

describe('date-only calculations', () => {
  it.each([
    ['2024-02-29', true],
    ['2026-02-29', false],
    ['2026-04-31', false],
    ['0001-01-01', true],
    ['0000-01-01', false],
    ['9999-12-31', true],
    ['2026-13-01', false],
    ['2026-00-01', false],
    ['2026-12-00', false],
    ['26-01-01', false],
  ])('validates %s', (value, valid) => {
    expect(!!parseDate(value)).toBe(valid);
  });
  it.each([
    ['近 7 天', '2026-01-03', ['2025-12-28', '2026-01-03']],
    ['最近30天', '2024-03-01', ['2024-02-01', '2024-03-01']],
    ['今天', '2026-12-19', ['2026-12-19', '2026-12-19']],
    ['昨天', '2026-01-01', ['2025-12-31', '2025-12-31']],
    ['本周至今', '2026-12-20', ['2026-12-14', '2026-12-20']],
    ['本周', '2026-12-21', ['2026-12-21', '2026-12-21']],
    ['上周', '2026-12-21', ['2026-12-14', '2026-12-20']],
    ['上周一到周五', '2026-12-19', ['2026-12-07', '2026-12-11']],
    ['本月', '2026-12-19', ['2026-12-01', '2026-12-19']],
    ['本月至今', '2026-12-01', ['2026-12-01', '2026-12-01']],
    ['上月', '2026-01-20', ['2025-12-01', '2025-12-31']],
    ['上月', '2024-03-20', ['2024-02-01', '2024-02-29']],
  ])('resolves %s at %s', (text, today, expected) =>
    expect(resolveDateRange(text, today)).toEqual(expected),
  );
  it('rejects unsupported expressions and out of bounds arithmetic', () => {
    for (const value of ['近0天', '近3661天', '近2.5天', '随便一天', '下个月'])
      expect(resolveDateRange(value, '2026-12-19')).toBeUndefined();
    expect(resolveDateRange('今天', 'invalid')).toBeUndefined();
    expect(resolveDateRange('昨天', '0001-01-01')).toBeUndefined();
    expect(resolveDateRange('上月', '0001-01-01')).toBeUndefined();
    expect(resolveDateRange('近3660天', '2026-12-19')).toBeDefined();
  });
  it('validates limits, order and inclusive duration', () => {
    expect(rangeDays(['2024-02-28', '2024-03-01'])).toBe(3);
    expect(rangeError(['', ''])).toContain('请选择');
    expect(rangeError(['bad', '2026-01-01'])).toContain('有效日期');
    expect(rangeError(['2026-02-01', '2026-01-01'])).toContain('不能晚于');
    expect(rangeError(['2026-01-01', '2026-12-31'], '2026-01-02')).toContain('不能早于');
    expect(rangeError(['2026-01-01', '2026-12-31'], undefined, '2026-12-30')).toContain('不能晚于');
    expect(rangeError(['2026-01-01', '2026-12-31'], 'invalid')).toContain('配置无效');
    expect(rangeError(['2026-01-01', '2026-12-31'], '2027-01-01', '2026-12-31')).toContain(
      '最早日期',
    );
    expect(rangeError(['2026-01-01', '2026-12-31'], '2026-01-01', '2026-12-31')).toBe('');
  });
});

describe('DateRangePicker', () => {
  it('previews presets without updating the value until confirmation', async () => {
    const wrapper = mountRange();
    await open(wrapper);
    expect(document.activeElement).toBe(panel().querySelector('input'));
    await action('最近 7 天');
    expect(panel().querySelector('[role="status"]')!.textContent).toBe(
      '2026-12-13 至 2026-12-19，共 7 天',
    );
    expect(wrapper.emitted('change')).toBeUndefined();
    await action('确认范围');
    expect(wrapper.emitted('update:modelValue')).toEqual([[['2026-12-13', '2026-12-19']]]);
    expect(panel()).toBeNull();
    expect(document.activeElement).toBe(wrapper.get('button').element);
  });
  it('parses expressions, handles IME and rejects invalid or inverted ranges', async () => {
    const wrapper = mountRange();
    await open(wrapper);
    const input = await enter('上周一到周五');
    expect(panel().querySelector('[role="status"]')!.textContent).toContain(
      '2026-12-07 至 2026-12-11',
    );
    input.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true }),
    );
    await flushPromises();
    expect(wrapper.emitted('change')).toBeUndefined();
    input.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }));
    await enter('不知道');
    expect(panel().querySelector('[role="status"]')!.textContent).toContain('未识别');
    expect(
      panel().querySelector<HTMLButtonElement>('.au-date-range-picker__confirm')!.disabled,
    ).toBe(true);
    await enter('近 30 天');
    const fields = panel().querySelectorAll<HTMLInputElement>('.au-date-range-picker__date');
    fields[0].value = '2026-12-31';
    fields[0].dispatchEvent(new Event('input', { bubbles: true }));
    await flushPromises();
    expect(input.value).toBe('');
    expect(panel().querySelector('[role="status"]')!.textContent).toContain('开始日期不能晚于');
  });
  it('cancels drafts, resets on reopening and reflects external updates', async () => {
    const initial: DateRange = ['2026-12-01', '2026-12-05'];
    const wrapper = mountRange({ modelValue: initial, clearable: true });
    await open(wrapper);
    await action('最近 7 天');
    await action('取消');
    expect(wrapper.emitted('change')).toBeUndefined();
    await open(wrapper);
    expect(panel().querySelector('[role="status"]')!.textContent).toContain(
      '2026-12-01 至 2026-12-05',
    );
    await wrapper.setProps({ modelValue: ['2026-12-10', '2026-12-15'] });
    expect(panel().querySelector('[role="status"]')!.textContent).toContain(
      '2026-12-10 至 2026-12-15',
    );
    await action('确认范围');
    expect(wrapper.emitted('change')).toBeUndefined();
    await wrapper.get('[aria-label="清空日期范围"]').trigger('click');
    expect(wrapper.emitted('change')).toEqual([[undefined]]);
  });
  it('enforces bounds without truncation and handles invalid reference dates', async () => {
    const wrapper = mountRange({ min: '2026-12-15', max: '2026-12-19' });
    await open(wrapper);
    expect(
      Array.from(
        panel().querySelectorAll<HTMLButtonElement>('.au-date-range-picker__presets button'),
      ).every((button) => button.disabled),
    ).toBe(true);
    await enter('近 7 天');
    expect(panel().querySelector('[role="status"]')!.textContent).toContain('不能早于');
    await wrapper.setProps({ today: 'invalid' });
    await enter('今天');
    expect(panel().querySelector('[role="status"]')!.textContent).toBe('参考日期无效');
  });
  it.each(['disabled', 'readonly'])('blocks all edits while %s', async (state) => {
    const wrapper = mountRange({
      [state]: true,
      modelValue: ['2026-12-01', '2026-12-19'],
      clearable: true,
    });
    await open(wrapper);
    expect(panel()).toBeNull();
    expect(wrapper.find('[aria-label="清空日期范围"]').attributes('disabled')).toBeDefined();
    expect(wrapper.emitted('change')).toBeUndefined();
  });
  it('keeps Tab within the date editor and closes on disabled state', async () => {
    const wrapper = mountRange();
    await open(wrapper);
    const first = panel().querySelector<HTMLButtonElement>('button')!;
    first.focus();
    first.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true, cancelable: true }),
    );
    await flushPromises();
    expect(document.activeElement!.textContent).toBe('取消');
    // Confirmation is disabled before selecting a range, so Cancel is the last available control.
    expect(panel()).not.toBeNull();
    await wrapper.setProps({ disabled: true });
    await flushPromises();
    expect(panel()).toBeNull();
  });
});
