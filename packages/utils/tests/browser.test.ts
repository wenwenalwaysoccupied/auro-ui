import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  createStorage,
  addEvent,
  setInnerText,
  downloadFile,
  fileToBase64,
  checkSys,
} from '../src/browser';
afterEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
describe('browser tools', () => {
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
