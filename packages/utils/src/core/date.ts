export type DateInput = Date | string | number;
export interface FormatDateOptions {
  utc?: boolean;
}
const toDate = (value: DateInput): Date => {
  const date = value instanceof Date ? new Date(value.getTime()) : new Date(value);
  if (Number.isNaN(date.getTime())) throw new RangeError('Invalid date');
  return date;
};
/** Numeric timestamps use milliseconds. UTC output is deterministic across environments. */
export function formatDate(
  value: DateInput,
  pattern = 'yyyy-MM-dd HH:mm:ss',
  options: FormatDateOptions = {},
): string {
  const date = toDate(value);
  const get = (local: keyof Date, utc: keyof Date) =>
    (date[options.utc ? utc : local] as () => number).call(date);
  const tokens: Record<string, string> = {
    yyyy: String(get('getFullYear', 'getUTCFullYear')),
    MM: String(get('getMonth', 'getUTCMonth') + 1).padStart(2, '0'),
    dd: String(get('getDate', 'getUTCDate')).padStart(2, '0'),
    HH: String(get('getHours', 'getUTCHours')).padStart(2, '0'),
    mm: String(get('getMinutes', 'getUTCMinutes')).padStart(2, '0'),
    ss: String(get('getSeconds', 'getUTCSeconds')).padStart(2, '0'),
  };
  return pattern.replace(/yyyy|MM|dd|HH|mm|ss/g, (token) => tokens[token]);
}
export const formatTime = formatDate;
export function relativeTime(
  value: DateInput,
  now: DateInput = Date.now(),
  locale = 'zh-CN',
): string {
  const seconds = (toDate(value).getTime() - toDate(now).getTime()) / 1000;
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ['year', 31536000],
    ['month', 2592000],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
    ['second', 1],
  ];
  const [unit, divisor] =
    units.find(([, size]) => Math.abs(seconds) >= size) ?? units[units.length - 1];
  return new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(
    Math.round(seconds / divisor),
    unit,
  );
}
export function isLeapYear(year: number): boolean {
  if (!Number.isInteger(year)) throw new TypeError('Year must be an integer');
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}
/** Month is 1-based. */
export function lastDay(year: number, month: number): number {
  if (!Number.isInteger(month) || month < 1 || month > 12)
    throw new RangeError('Month must be between 1 and 12');
  return [31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
}
export function getIntradayZeroTime(value: DateInput = Date.now()): number {
  const date = toDate(value);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}
