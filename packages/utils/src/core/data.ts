export function unique<T>(items: readonly T[]): T[] {
  return [...new Set(items)];
}
export const uniqueArr = unique;
export function uniqueBy<T, K>(items: readonly T[], key: (item: T) => K): T[] {
  const seen = new Set<K>();
  return items.filter((item) => {
    const value = key(item);
    if (seen.has(value)) return false;
    seen.add(value);
    return true;
  });
}
/** Supports structured-cloneable values including circular references, Map, Set and Date. */
export function deepClone<T>(value: T): T {
  return structuredClone(value);
}
export function isNil(value: unknown): value is null | undefined {
  return value === null || value === undefined;
}
export function isNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}
export function isEmptyObject(value: unknown): boolean {
  return (
    typeof value === 'object' &&
    value !== null &&
    Object.getPrototypeOf(value) === Object.prototype &&
    Reflect.ownKeys(value).length === 0
  );
}
export function every<T>(
  items: readonly T[],
  predicate: (item: T, index: number) => boolean,
): boolean {
  return items.every(predicate);
}
export function thousandSeparator(value: number | string): string {
  const text = String(value);
  if (!/^-?\d+(\.\d+)?$/.test(text)) throw new TypeError('Expected a decimal number');
  const [integer, fraction] = text.split('.');
  return (
    integer.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (fraction === undefined ? '' : `.${fraction}`)
  );
}
export function uuid(): string {
  return globalThis.crypto.randomUUID();
}
export const UUID = uuid;
export function chunk<T>(items: readonly T[], size: number): T[][] {
  if (!Number.isInteger(size) || size < 1)
    throw new RangeError('Chunk size must be a positive integer');
  const result: T[][] = [];
  for (let i = 0; i < items.length; i += size) result.push(items.slice(i, i + size));
  return result;
}
export const validators = {
  email: (value: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
  mobile: (value: string): boolean => /^1[3-9]\d{9}$/.test(value),
  url: (value: string): boolean => {
    try {
      return ['http:', 'https:'].includes(new URL(value).protocol);
    } catch {
      return false;
    }
  },
};
