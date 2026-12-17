import { describe, it, expect, vi, afterEach } from 'vitest';
import { gzipSync, gunzipSync } from 'node:zlib';
import {
  createStorage,
  addEvent,
  setInnerText,
  downloadFile,
  fileToBase64,
  checkSys,
  compress,
  uncompress,
} from '../src/browser';
afterEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
describe('browser tools', () => {
  it.each([
    null,
    false,
    42,
    '',
    '中文与 emoji 🎉',
    [1, '二', true],
    { name: 'Auro', nested: { ok: true } },
  ])('round trips JSON data through gzip Base64 (%#)', (data) => {
    vi.stubGlobal('CompressionStream', undefined);
    vi.stubGlobal('DecompressionStream', undefined);
    const encoded = compress(data);
    expect(typeof encoded).toBe('string');
    expect(JSON.parse(gunzipSync(Buffer.from(encoded, 'base64')).toString('utf8'))).toEqual(data);
    expect(uncompress(encoded)).toEqual(data);
  });
  it('accepts existing JSON, empty input and gzip Base64 from other implementations', () => {
    const data = { title: '中文', items: [1, 2] };
    expect(uncompress(JSON.stringify(data))).toEqual(data);
    expect(uncompress('')).toEqual([]);
    expect(uncompress(gzipSync(JSON.stringify(data)).toString('base64'))).toEqual(data);
  });
  it('handles large values without passing the bytes as function arguments', () => {
    const data = Array.from({ length: 20000 }, (_, index) => ({ index, title: '条目 ' + index }));
    expect(uncompress(compress(data))).toEqual(data);
  });
  it('throws for invalid compressed data', () => {
    expect(() => uncompress('not valid base64!')).toThrow();
    const corrupted = Buffer.from(compress({ title: '校验' }), 'base64');
    corrupted[corrupted.length - 8] ^= 0xff;
    expect(() => uncompress(corrupted.toString('base64'))).toThrow();
  });
  it('stores typed values with TTL and clears only its namespace', () => {
    let now = 100;
    const storage = createStorage({ now: () => now });
    storage.set('user', { name: 'Auro' }, 50);
    expect(storage.get('user')).toEqual({ name: 'Auro' });
    now = 150;
    expect(storage.get('user')).toBeNull();
    storage.set('forever', 1);
    storage.set('immediate', 2, 0);
    expect(storage.get('immediate')).toBeNull();
    localStorage.setItem('unrelated', '1');
    storage.clear();
    expect(storage.get('forever')).toBeNull();
    expect(localStorage.getItem('unrelated')).toBe('1');
    expect(() => storage.set('x', 1, -1)).toThrow();
  });
  it('recovers corrupt data and supports injected storage and removal', () => {
    const storage = createStorage({ prefix: 'test:', storage: localStorage });
    for (const raw of ['invalid', 'null', '{}', '{"value":1,"expires":"wrong"}']) {
      localStorage.setItem('test:x', raw);
      expect(storage.get('x')).toBeNull();
    }
    storage.set('x', 1);
    storage.remove('x');
    expect(storage.get('x')).toBeNull();
  });
  it('returns disposal and treats text as plain text', () => {
    const node = document.createElement('div');
    const handler = vi.fn();
    const off = addEvent(node, 'click', handler);
    node.click();
    off();
    node.click();
    expect(handler).toHaveBeenCalledTimes(1);
    setInnerText(node, '<script>unsafe</script>');
    expect(node.querySelector('script')).toBeNull();
    expect(node.textContent).toContain('<script>');
  });
  it('removes the temporary download node and revokes only owned blob URLs', () => {
    vi.useFakeTimers();
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const revoke = vi.fn();
    vi.stubGlobal(
      'URL',
      Object.assign(URL, { createObjectURL: vi.fn(() => 'blob:test'), revokeObjectURL: revoke }),
    );
    downloadFile(new Blob(['a']), 'a.txt');
    expect(click).toHaveBeenCalled();
    expect(document.querySelector('a[download]')).toBeNull();
    vi.advanceTimersByTime(1000);
    expect(revoke).toHaveBeenCalledWith('blob:test');
    downloadFile('https://example.com/a');
    vi.useRealTimers();
  });
  it('encodes a file and detects the current platform', async () => {
    const value = await fileToBase64(new Blob(['hello'], { type: 'text/plain' }));
    expect(value).toBe('data:text/plain;base64,aGVsbG8=');
    expect(checkSys()).toBeTypeOf('string');
  });
});
