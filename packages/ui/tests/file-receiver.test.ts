import { afterEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import {
  FileReceiver,
  type FileReceiverInstance,
  type FileUpload,
} from '../src/components/file-receiver';
enableAutoUnmount(afterEach);
const file = (name = 'test.txt', content = 'hello', type = 'text/plain') =>
  new File([content], name, { type, lastModified: 1 });
const api = (wrapper: ReturnType<typeof mount>) => wrapper.vm as unknown as FileReceiverInstance;

describe('FileReceiver', () => {
  it('receives local files and rejects invalid, oversized, duplicate and excess files', async () => {
    const wrapper = mount(FileReceiver, { props: { accept: '.txt', maxFiles: 1, maxSize: 10 } });
    api(wrapper).addFiles([
      file(),
      file('bad.png'),
      file('big.txt', 'a'.repeat(11)),
      file(),
      file('extra.txt'),
    ]);
    await flushPromises();
    expect(wrapper.findAll('.au-file-receiver__item')).toHaveLength(1);
    expect(wrapper.text()).toContain('已添加');
    expect(wrapper.text()).not.toContain('上传完成');
    expect(
      (wrapper.emitted('reject')![0][0] as { reason: string }[]).map((item) => item.reason),
    ).toEqual(['type', 'size', 'duplicate', 'limit']);
    await wrapper.get('[aria-label="移除test.txt"]').trigger('click');
    expect(wrapper.findAll('.au-file-receiver__item')).toHaveLength(0);
  });
  it('limits concurrent work, reports progress and ignores late completion after cancellation', async () => {
    const requests: {
      signal: AbortSignal;
      progress: (value: number) => void;
      resolve: (value: unknown) => void;
    }[] = [];
    const upload: FileUpload = (_file, { signal, onProgress }) =>
      new Promise((resolve) => requests.push({ signal, progress: onProgress, resolve }));
    const wrapper = mount(FileReceiver, { props: { upload, concurrency: 1 } });
    api(wrapper).addFiles([file('a.txt'), file('b.txt')]);
    await flushPromises();
    expect(requests).toHaveLength(1);
    requests[0].progress(100);
    await flushPromises();
    expect(wrapper.get('progress').attributes('value')).toBe('99');
    await wrapper.get('[aria-label="取消上传a.txt"]').trigger('click');
    expect(requests[0].signal.aborted).toBe(true);
    expect(requests).toHaveLength(2);
    requests[0].resolve('late');
    requests[1].resolve('saved');
    await flushPromises();
    expect(wrapper.emitted('success')).toHaveLength(1);
    expect(wrapper.text()).toContain('已取消');
    expect(wrapper.text()).toContain('上传完成');
  });
  it('retains failed files for retry and starts manual uploads only on request', async () => {
    const upload = vi.fn().mockRejectedValueOnce(new Error('网络断开')).mockResolvedValue('ok');
    const wrapper = mount(FileReceiver, { props: { upload, autoUpload: false } });
    api(wrapper).addFiles([file()]);
    await flushPromises();
    expect(upload).not.toHaveBeenCalled();
    await wrapper.get('.au-file-receiver__choose:last-child').trigger('click');
    await flushPromises();
    expect(wrapper.text()).toContain('网络断开');
    await wrapper.get('[aria-label="重试test.txt"]').trigger('click');
    await flushPromises();
    expect(wrapper.emitted('success')).toHaveLength(1);
  });
  it('handles drop and paste locally without consuming plain text', async () => {
    const wrapper = mount(FileReceiver);
    await wrapper
      .get('.au-file-receiver__dropzone')
      .trigger('drop', { dataTransfer: { types: ['Files'], files: [file('drop.txt')] } });
    await wrapper.trigger('paste', { clipboardData: { files: [file('paste.txt')] } });
    expect(wrapper.findAll('.au-file-receiver__item')).toHaveLength(2);
    const event = new Event('paste', { bubbles: true, cancelable: true });
    Object.defineProperty(event, 'clipboardData', { value: { files: [] } });
    wrapper.element.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
  });
  it('aborts on disabled, clear and unmount and prevents disabled additions', async () => {
    const signals: AbortSignal[] = [];
    const upload: FileUpload = (_file, { signal }) => {
      signals.push(signal);
      return new Promise(() => {});
    };
    const wrapper = mount(FileReceiver, { props: { upload } });
    api(wrapper).addFiles([file()]);
    await wrapper.setProps({ disabled: true });
    expect(signals[0].aborted).toBe(true);
    api(wrapper).addFiles([file('blocked.txt')]);
    expect(wrapper.findAll('.au-file-receiver__item')).toHaveLength(1);
    await wrapper.setProps({ disabled: false });
    api(wrapper).clear();
    api(wrapper).addFiles([file('next.txt')]);
    wrapper.unmount();
    expect(signals[1].aborted).toBe(true);
  });
  it('uses MIME wildcards, single mode and safe numeric defaults', async () => {
    const wrapper = mount(FileReceiver, {
      props: { accept: 'image/*', multiple: false, maxFiles: NaN, maxSize: -1 },
    });
    api(wrapper).addFiles([file('a.png', 'a', 'image/png'), file('b.png', 'b', 'image/png')]);
    await flushPromises();
    expect(wrapper.findAll('.au-file-receiver__item')).toHaveLength(1);
    expect(wrapper.text()).toContain('最多添加 1 个文件');
  });
});

it('does not upload queued files twice when callbacks throw synchronously', async () => {
  const upload = vi.fn(() => {
    throw new Error('同步失败');
  });
  const wrapper = mount(FileReceiver, { props: { upload, concurrency: 1 } });
  api(wrapper).addFiles([file('a.txt'), file('b.txt'), file('c.txt')]);
  await flushPromises();
  expect(upload).toHaveBeenCalledTimes(3);
  expect(wrapper.findAll('.au-file-receiver__status--error')).toHaveLength(3);
});
