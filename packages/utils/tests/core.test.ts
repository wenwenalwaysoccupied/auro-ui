import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  formatDate,
  formatTime,
  relativeTime,
  isLeapYear,
  lastDay,
  getIntradayZeroTime,
  unique,
  uniqueArr,
  uniqueBy,
  deepClone,
  isNil,
  isNumber,
  isEmptyObject,
  every,
  thousandSeparator,
  UUID,
  chunk,
  validators,
  amountCapital,
  createEventBus,
  createPolling,
} from '../src/index';
afterEach(() => vi.useRealTimers());
describe('dates', () => {
  it('formats every supported token in UTC and local time', () => {
    const date = new Date('2026-12-16T08:09:05Z');
    expect(formatDate(date, undefined, { utc: true })).toBe('2026-12-16 08:09:05');
    expect(formatTime(0, 'yyyy-MM-dd', { utc: true })).toBe('1970-01-01');
    expect(formatDate(new Date(2024, 1, 3, 4, 5, 6))).toBe('2024-02-03 04:05:06');
    expect(() => formatDate('invalid')).toThrow(RangeError);
  });
  it.each([
    [2024, true],
    [2000, true],
    [1900, false],
    [2023, false],
  ])('checks leap year %i', (year, expected) => {
    expect(isLeapYear(year)).toBe(expected);
  });
  it('validates months and computes local midnight without mutating input', () => {
    expect(lastDay(2024, 2)).toBe(29);
    expect(lastDay(2023, 2)).toBe(28);
    expect(lastDay(2026, 4)).toBe(30);
    expect(() => lastDay(2026, 0)).toThrow();
    expect(() => lastDay(2026, 13)).toThrow();
    expect(() => lastDay(2026, 1.5)).toThrow();
    expect(() => isLeapYear(1.2)).toThrow();
    const date = new Date(2026, 11, 16, 12);
    expect(getIntradayZeroTime(date)).toBe(new Date(2026, 11, 16).getTime());
    expect(date.getHours()).toBe(12);
    expect(getIntradayZeroTime()).toBeTypeOf('number');
  });
  it('selects relative units, supports past, future and default now', () => {
    const units = [
      [1, 'second'],
      [60, 'minute'],
      [3600, 'hour'],
      [86400, 'day'],
      [2592000, 'month'],
      [31536000, 'year'],
    ] as const;
    for (const [seconds, unit] of units)
      expect(relativeTime(seconds * 1000, 0, 'en')).toBe(
        new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(1, unit),
      );
    expect(relativeTime(-120000, 0, 'en')).toBe('2 minutes ago');
    expect(relativeTime(0, 0, 'en')).toBe('now');
    expect(relativeTime(Date.now())).toBeTypeOf('string');
  });
});
describe('data', () => {
  it('deduplicates by identity and key without modifying source', () => {
    const data = [1, 1, 2, NaN, NaN];
    expect(unique(data)).toEqual([1, 2, NaN]);
    expect(uniqueArr([])).toEqual([]);
    const first = { id: 1 };
    expect(uniqueBy([first, { id: 1 }, { id: 2 }], (item) => item.id)).toEqual([first, { id: 2 }]);
    expect(data).toHaveLength(5);
  });
  it('deep clones circular and structured values, rejecting functions', () => {
    const source: { date: Date; map: Map<string, number>; self?: unknown } = {
      date: new Date(0),
      map: new Map([['a', 1]]),
    };
    source.self = source;
    const clone = deepClone(source);
    expect(clone).not.toBe(source);
    expect(clone.self).toBe(clone);
    expect(clone.date).toEqual(new Date(0));
    expect(clone.map.get('a')).toBe(1);
    expect(() => deepClone(() => 0)).toThrow();
  });
  it('validates data types and numeric inputs', () => {
    expect(isNil(null)).toBe(true);
    expect(isNil(undefined)).toBe(true);
    expect(isNil(0)).toBe(false);
    expect(isNumber(2)).toBe(true);
    expect(isNumber(NaN)).toBe(false);
    expect(isNumber(Infinity)).toBe(false);
    expect(isNumber('2')).toBe(false);
    expect(isEmptyObject({})).toBe(true);
    for (const value of [null, [], new Date(), { a: 1 }, Object.create(null), 1])
      expect(isEmptyObject(value)).toBe(false);
    expect(isEmptyObject({ [Symbol('x')]: 1 })).toBe(false);
    expect(every([2, 4], (value) => value % 2 === 0)).toBe(true);
    expect(every([1, 2], (value) => value > 1)).toBe(false);
  });
  it('groups decimal strings without losing precision', () => {
    expect(thousandSeparator('12345678901234567890.000')).toBe('12,345,678,901,234,567,890.000');
    expect(thousandSeparator(-1000.25)).toBe('-1,000.25');
    expect(thousandSeparator(0)).toBe('0');
    expect(() => thousandSeparator('abc')).toThrow();
    expect(() => thousandSeparator(Infinity)).toThrow();
  });
  it('chunks and validates bounds', () => {
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
    expect(chunk([], 1)).toEqual([]);
    for (const size of [0, -1, 1.5]) expect(() => chunk([], size)).toThrow();
    expect(UUID()).toMatch(/^[\da-f-]{36}$/);
  });
  it('validates email, mobile and http URLs', () => {
    expect(validators.email('a@b.com')).toBe(true);
    expect(validators.email('bad')).toBe(false);
    expect(validators.mobile('13800138000')).toBe(true);
    expect(validators.mobile('123')).toBe(false);
    expect(validators.url('https://example.com')).toBe(true);
    expect(validators.url('javascript:alert(1)')).toBe(false);
    expect(validators.url('invalid')).toBe(false);
  });
});
describe('amountCapital', () => {
  it.each([
    ['0', '零元整'],
    ['1', '壹元整'],
    ['10', '壹拾元整'],
    ['101', '壹佰零壹元整'],
    ['1001', '壹仟零壹元整'],
    ['10000', '壹万元整'],
    ['10001.05', '壹万零壹元零伍分'],
    ['100000001', '壹亿零壹元整'],
    ['100100000', '壹亿零壹拾万元整'],
    ['12.30', '壹拾贰元叁角'],
    ['0.01', '零元零壹分'],
    ['-1.11', '负壹元壹角壹分'],
    ['-0.00', '零元整'],
    ['1000000000000', '壹万亿元整'],
  ])('formats %s', (input, output) => {
    expect(amountCapital(input)).toBe(output);
  });
  it('rejects invalid and unsupported precision', () => {
    for (const value of ['1.001', 'x', '1e5', '10000000000000000', NaN, Infinity])
      expect(() => amountCapital(value)).toThrow(RangeError);
  });
});
describe('events', () => {
  it('isolates instances, unsubscribes during emit, and clears', () => {
    const bus = createEventBus<{ value: number }>();
    const callback = vi.fn();
    const off = bus.on('value', callback);
    bus.emit('value', 1);
    expect(callback).toHaveBeenCalledWith(1);
    off();
    bus.emit('value', 2);
    expect(callback).toHaveBeenCalledTimes(1);
    bus.on('value', callback);
    bus.clear();
    bus.emit('value', 3);
    bus.emit('missing' as 'value', 4);
    expect(callback).toHaveBeenCalledTimes(1);
  });
});
describe('polling', () => {
  it('does not overlap tasks, starts idempotently and stops late results', async () => {
    vi.useFakeTimers();
    let resolve: (value: number) => void = () => {};
    const task = vi.fn(
      () =>
        new Promise<number>((done) => {
          resolve = done;
        }),
    );
    const onResult = vi.fn();
    const polling = createPolling(task, { interval: 10, onResult });
    polling.start();
    polling.start();
    expect(polling.running).toBe(true);
    await vi.advanceTimersByTimeAsync(100);
    expect(task).toHaveBeenCalledTimes(1);
    resolve(1);
    await vi.advanceTimersByTimeAsync(10);
    expect(onResult).toHaveBeenCalledWith(1);
    expect(task).toHaveBeenCalledTimes(2);
    polling.stop();
    resolve(2);
    await vi.advanceTimersByTimeAsync(100);
    expect(onResult).toHaveBeenCalledTimes(1);
    expect(polling.running).toBe(false);
  });
  it('reports errors and supports restart/default options', async () => {
    vi.useFakeTimers();
    const onError = vi.fn();
    const polling = createPolling(
      () => {
        throw new Error('offline');
      },
      { interval: 10, onError },
    );
    polling.start();
    await vi.advanceTimersByTimeAsync(11);
    expect(onError).toHaveBeenCalledTimes(2);
    polling.stop();
    polling.start();
    expect(onError).toHaveBeenCalledTimes(3);
    polling.stop();
    const defaults = createPolling(() => 1);
    defaults.start();
    await vi.advanceTimersByTimeAsync(1001);
    defaults.stop();
    for (const interval of [-1, NaN]) expect(() => createPolling(() => 0, { interval })).toThrow();
  });
  it('does not report a rejected cancelled task', async () => {
    const onError = vi.fn();
    let reject: (error: Error) => void = () => {};
    const polling = createPolling(
      () =>
        new Promise((_, fail) => {
          reject = fail;
        }),
      { onError },
    );
    polling.start();
    polling.stop();
    reject(new Error('aborted'));
    await Promise.resolve();
    expect(onError).not.toHaveBeenCalled();
  });
});
