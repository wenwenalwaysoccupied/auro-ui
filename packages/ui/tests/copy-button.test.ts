import { afterEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { CopyButton } from '../src/components/copy-button';

enableAutoUnmount(afterEach);
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
const clipboard = (writeText = vi.fn().mockResolvedValue(undefined)) => {
  vi.stubGlobal('navigator', { clipboard: { writeText } });
  return writeText;
};

describe('CopyButton', () => {
  it('copies the exact text and only announces success after the browser resolves', async () => {
    let resolveCopy!: () => void;
    const write = clipboard(
      vi.fn(
        () =>
          new Promise<void>((resolve) => {
            resolveCopy = resolve;
          }),
      ),
    );
    const component = mount(CopyButton, { props: { text: '  AU-1001\nAU-1002  ' } });
    await component.get('button').trigger('click');
    expect(write).toHaveBeenCalledWith('  AU-1001\nAU-1002  ');
    expect(component.emitted('copy')).toBeUndefined();
    expect(component.get('button').attributes('disabled')).toBeDefined();
    await component.get('button').trigger('click');
    expect(write).toHaveBeenCalledTimes(1);
    resolveCopy();
    await flushPromises();
    expect(component.emitted('copy')).toEqual([['  AU-1001\nAU-1002  ']]);
    expect(component.get('button').text()).toBe('已复制');
    expect(component.get('[role="status"]').text()).toBe('已复制');
  });

  it('restores the label after the configured feedback duration', async () => {
    vi.useFakeTimers();
    clipboard();
    const component = mount(CopyButton, { props: { text: 'value', feedbackDuration: 500 } });
    await component.get('button').trigger('click');
    await flushPromises();
    await vi.advanceTimersByTimeAsync(499);
    expect(component.get('button').text()).toBe('已复制');
    await vi.advanceTimersByTimeAsync(1);
    expect(component.get('button').text()).toBe('复制');
  });

  it('shows failure, emits the reason and allows a retry', async () => {
    const reason = new Error('Permission denied');
    const write = clipboard(vi.fn().mockRejectedValueOnce(reason).mockResolvedValue(undefined));
    const component = mount(CopyButton, {
      props: { text: 'value', label: '复制订单号', iconOnly: true },
    });
    expect(component.get('button').attributes('aria-label')).toBe('复制订单号');
    expect(component.get('button').text()).toBe('');
    await component.get('button').trigger('click');
    await flushPromises();
    expect(component.get('[role="status"]').text()).toBe('复制失败，请手动选择内容');
    expect(component.emitted('copy')).toBeUndefined();
    expect(component.emitted('error')).toEqual([[reason]]);
    await component.get('button').trigger('click');
    await flushPromises();
    expect(write).toHaveBeenCalledTimes(2);
    expect(component.get('button').attributes('aria-label')).toBe('复制订单号，已复制');
  });

  it('handles unavailable clipboard without claiming success', async () => {
    vi.stubGlobal('navigator', {});
    const component = mount(CopyButton, { props: { text: 'value' } });
    await component.get('button').trigger('click');
    await flushPromises();
    expect(component.emitted('error')).toHaveLength(1);
    expect(component.emitted('copy')).toBeUndefined();
    expect(component.text()).toContain('复制失败');
  });

  it.each([{ text: '' }, { text: 'value', disabled: true }])(
    'does not copy when unavailable: %o',
    async (props) => {
      const write = clipboard();
      const component = mount(CopyButton, { props });
      await component.get('button').trigger('click');
      expect(write).not.toHaveBeenCalled();
    },
  );

  it.each(['text', 'disabled', 'unmount'])(
    'ignores stale results after %s changes',
    async (state) => {
      let resolveCopy!: () => void;
      clipboard(
        vi.fn(
          () =>
            new Promise<void>((resolve) => {
              resolveCopy = resolve;
            }),
        ),
      );
      const component = mount(CopyButton, { props: { text: 'original' } });
      await component.get('button').trigger('click');
      if (state === 'unmount') component.unmount();
      else await component.setProps({ [state]: state === 'text' ? 'new' : true });
      resolveCopy();
      await flushPromises();
      expect(component.emitted('copy')).toBeUndefined();
      expect(component.emitted('error')).toBeUndefined();
    },
  );
});
