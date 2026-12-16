function requireBrowser(): void {
  if (typeof window === 'undefined') throw new Error('This utility requires a browser environment');
}
export function downloadFile(data: Blob | string, filename = 'download'): void {
  requireBrowser();
  const url = data instanceof Blob ? URL.createObjectURL(data) : data;
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  document.body.append(link);
  try {
    link.click();
  } finally {
    link.remove();
    if (data instanceof Blob) setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
export function fileToBase64(file: Blob): Promise<string> {
  requireBrowser();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error('Could not read file'));
    reader.onabort = () => reject(new DOMException('Read aborted', 'AbortError'));
    reader.readAsDataURL(file);
  });
}
export async function blobToJSON<T = unknown>(blob: Blob): Promise<T> {
  return JSON.parse(await blob.text()) as T;
}
export interface StorageOptions {
  prefix?: string;
  storage?: Storage;
  now?: () => number;
}
export function createStorage(options: StorageOptions = {}) {
  const prefix = options.prefix ?? 'auro:';
  const getStore = () => {
    if (options.storage) return options.storage;
    requireBrowser();
    return window.localStorage;
  };
  const now = options.now ?? Date.now;
  return {
    set<T>(key: string, value: T, ttl?: number): void {
      if (ttl !== undefined && (!Number.isFinite(ttl) || ttl < 0))
        throw new RangeError('TTL must be non-negative');
      getStore().setItem(
        prefix + key,
        JSON.stringify({ value, expires: ttl === undefined ? null : now() + ttl }),
      );
    },
    get<T>(key: string): T | null {
      const store = getStore();
      const raw = store.getItem(prefix + key);
      if (raw === null) return null;
      try {
        const parsed: unknown = JSON.parse(raw);
        if (
          typeof parsed !== 'object' ||
          parsed === null ||
          !('value' in parsed) ||
          !('expires' in parsed)
        )
          throw new Error('Invalid stored data');
        const entry = parsed as { value: T; expires: number | null };
        if (
          entry.expires !== null &&
          (typeof entry.expires !== 'number' || entry.expires <= now())
        ) {
          store.removeItem(prefix + key);
          return null;
        }
        return entry.value;
      } catch {
        store.removeItem(prefix + key);
        return null;
      }
    },
    remove(key: string): void {
      getStore().removeItem(prefix + key);
    },
    clear(): void {
      const store = getStore();
      for (const key of Object.keys(store)) if (key.startsWith(prefix)) store.removeItem(key);
    },
  };
}
export function addEvent<T extends EventTarget>(
  target: T,
  type: string,
  listener: EventListener,
  options?: AddEventListenerOptions,
): () => void {
  target.addEventListener(type, listener, options);
  return () => target.removeEventListener(type, listener, options);
}
export function setInnerText(target: HTMLElement, text: string): void {
  target.textContent = text;
}
export function checkSys(): string {
  requireBrowser();
  const ua = navigator.userAgent;
  return /Windows/i.test(ua)
    ? 'Windows'
    : /Mac/i.test(ua)
      ? 'macOS'
      : /Android/i.test(ua)
        ? 'Android'
        : /iPhone|iPad/i.test(ua)
          ? 'iOS'
          : 'Other';
}
export async function compressText(text: string): Promise<Uint8Array> {
  const stream = new Blob([text]).stream().pipeThrough(new CompressionStream('gzip'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}
export async function uncompressText(data: Uint8Array<ArrayBuffer>): Promise<string> {
  const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Response(stream).text();
}
