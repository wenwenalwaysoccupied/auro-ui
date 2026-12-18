export type DateRange = [string, string];
export type DateRangePreset = 'last7' | 'last30' | 'thisMonth' | 'lastWeek';

/** Calendar arithmetic uses UTC fields; values remain date-only strings. */
export const parseDate = (value: string): Date | undefined => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return;
  const [year, month, day] = value.split('-').map(Number);
  if (year < 1 || year > 9999) return;
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  date.setUTCHours(0, 0, 0, 0);
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  )
    return;
  return date;
};
export const dateString = (date: Date): string =>
  `${String(date.getUTCFullYear()).padStart(4, '0')}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(date.getUTCDate()).padStart(2, '0')}`;
export const localToday = (): string => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};
const shift = (value: string, days: number): string | undefined => {
  const date = parseDate(value);
  if (!date) return;
  date.setUTCDate(date.getUTCDate() + days);
  const next = dateString(date);
  return parseDate(next) ? next : undefined;
};
export const rangeDays = (range: DateRange): number =>
  Math.round((parseDate(range[1])!.getTime() - parseDate(range[0])!.getTime()) / 86400000) + 1;
export const rangeError = (range: DateRange, min?: string, max?: string): string => {
  if ((min && !parseDate(min)) || (max && !parseDate(max))) return '可选日期范围配置无效';
  if (min && max && min > max) return '最早日期不能晚于最晚日期';
  if (!range[0] || !range[1]) return '请选择开始日期和结束日期';
  if (!parseDate(range[0]) || !parseDate(range[1])) return '请输入有效日期';
  if (range[0] > range[1]) return '开始日期不能晚于结束日期';
  if (min && range[0] < min) return `开始日期不能早于 ${min}`;
  if (max && range[1] > max) return `结束日期不能晚于 ${max}`;
  return '';
};
export const resolveDateRange = (text: string, today: string): DateRange | undefined => {
  if (!parseDate(today)) return;
  const value = text.replace(/\s+/g, '');
  let start: string | undefined;
  let end: string | undefined = today;
  const recent = /^(?:最近|近)(\d+)天$/.exec(value);
  if (recent) {
    const days = Number(recent[1]);
    if (days < 1 || days > 3660) return;
    start = shift(today, 1 - days);
  } else if (value === '今天') start = today;
  else if (value === '昨天') start = end = shift(today, -1);
  else if (['本周', '本周至今', '上周', '上周一到周五'].includes(value)) {
    const weekday = (parseDate(today)!.getUTCDay() + 6) % 7;
    start = shift(today, -weekday - (value.startsWith('上周') ? 7 : 0));
    if (value.startsWith('上周')) end = start && shift(start, value === '上周一到周五' ? 4 : 6);
  } else if (['本月', '本月至今', '上月'].includes(value)) {
    start = `${today.slice(0, 7)}-01`;
    if (value === '上月') {
      end = shift(start, -1);
      start = end && `${end.slice(0, 7)}-01`;
    }
  }
  return start && end && parseDate(start) && parseDate(end) ? [start, end] : undefined;
};
export const presetText: Record<DateRangePreset, string> = {
  last7: '最近 7 天',
  last30: '最近 30 天',
  thisMonth: '本月至今',
  lastWeek: '上周',
};
