import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { UndoAction, type UndoActionInstance } from '../src/components/undo-action';
enableAutoUnmount(afterEach);
beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe('UndoAction', () => {
  it('does not call the action before the deadline and undo prevents execution', async () => {
    const action = vi.fn();
    const wrapper = mount(UndoAction, { props: { action, duration: 3000 } });
    await wrapper.get('button').trigger('click');
    await vi.advanceTimersByTimeAsync(2000);
    expect(action).not.toHaveBeenCalled();
    await wrapper.get('.au-undo-action__undo').trigger('click');
    await vi.advanceTimersByTimeAsync(5000);
    expect(action).not.toHaveBeenCalled();
    expect(wrapper.emitted('undo')).toHaveLength(1);
    expect(wrapper.find('[role="status"]').exists()).toBe(false);
  });
  it('runs once at the deadline, blocks duplicates and only reports real success', async () => {
    let resolve!: (result: string) => void;
    const action = vi.fn(
      () =>
        new Promise<string>((done) => {
          resolve = done;
        }),
    );
    const wrapper = mount(UndoAction, { props: { action, duration: 1000 } });
    const api = wrapper.vm as unknown as UndoActionInstance;
    api.start();
    api.start();
    await vi.advanceTimersByTimeAsync(1000);
    api.undo();
    api.start();
    expect(action).toHaveBeenCalledTimes(1);
    expect(wrapper.emitted('success')).toBeUndefined();
    expect(wrapper.text()).toContain('正在执行');
    resolve('saved');
    await flushPromises();
    expect(wrapper.emitted('success')).toEqual([['saved']]);
  });
  it('keeps failure details and retries immediately', async () => {
    const action = vi.fn().mockRejectedValueOnce(new Error('没有权限')).mockResolvedValue('ok');
    const wrapper = mount(UndoAction, { props: { action, duration: 10 } });
    await wrapper.get('button').trigger('click');
    await vi.advanceTimersByTimeAsync(10);
    await flushPromises();
    expect(wrapper.get('[role="alert"]').text()).toBe('没有权限');
    await wrapper.get('.au-undo-action__undo').trigger('click');
    await flushPromises();
    expect(action).toHaveBeenCalledTimes(2);
    expect(wrapper.emitted('success')).toEqual([['ok']]);
  });
  it('cancels waiting work when disabled, replaced or unmounted', async () => {
    const action = vi.fn();
    const wrapper = mount(UndoAction, { props: { action } });
    await wrapper.get('button').trigger('click');
    await wrapper.setProps({ disabled: true });
    await vi.advanceTimersByTimeAsync(5000);
    expect(action).not.toHaveBeenCalled();
    await wrapper.setProps({ disabled: false });
    await wrapper.get('button').trigger('click');
    wrapper.unmount();
    await vi.advanceTimersByTimeAsync(5000);
    expect(action).not.toHaveBeenCalled();
  });
  it('aborts in-flight work and ignores late results after callback replacement', async () => {
    let resolve!: () => void;
    let signal!: AbortSignal;
    const action = ({ signal: value }: { signal: AbortSignal }) => {
      signal = value;
      return new Promise<void>((done) => {
        resolve = done;
      });
    };
    const wrapper = mount(UndoAction, { props: { action, duration: 0 } });
    await wrapper.get('button').trigger('click');
    await vi.advanceTimersByTimeAsync(0);
    await wrapper.setProps({ action: vi.fn() });
    expect(signal.aborted).toBe(true);
    resolve();
    await flushPromises();
    expect(wrapper.emitted('success')).toBeUndefined();
  });
});
