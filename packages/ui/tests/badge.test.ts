import { afterEach, describe, expect, it } from 'vitest';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import { h } from 'vue';
import { Badge } from '../src/index';

enableAutoUnmount(afterEach);

describe('Badge', () => {
  it('attaches a count to the default slot without intercepting its actions', async () => {
    let clicks = 0;
    const wrapper = mount(Badge, {
      props: { value: 8 },
      slots: { default: () => h('button', { onClick: () => clicks++ }, 'Inbox') },
    });
    expect(wrapper.classes()).toContain('au-badge--attached');
    expect(wrapper.get('.au-badge__content').text()).toBe('8');
    await wrapper.get('button').trigger('click');
    expect(clicks).toBe(1);
  });

  it('caps numeric counts and preserves the full value for assistive text', async () => {
    const wrapper = mount(Badge, { props: { value: 120 } });
    const content = () => wrapper.get('.au-badge__content');
    expect(content().text()).toBe('99+');
    expect(content().attributes('aria-label')).toBe('120');
    expect(content().attributes('title')).toBe('120');
    await wrapper.setProps({ max: 9 });
    expect(content().text()).toBe('9+');
    await wrapper.setProps({ value: 9 });
    expect(content().text()).toBe('9');
    await wrapper.setProps({ value: '120' });
    expect(content().text()).toBe('120');
  });

  it('hides zero and empty counts, can show zero and rejects invalid numeric counts', async () => {
    const wrapper = mount(Badge);
    expect(wrapper.find('.au-badge__content').exists()).toBe(false);
    await wrapper.setProps({ value: 0 });
    expect(wrapper.find('.au-badge__content').exists()).toBe(false);
    await wrapper.setProps({ showZero: true });
    expect(wrapper.get('.au-badge__content').text()).toBe('0');
    for (const value of [-1, NaN, Infinity]) {
      await wrapper.setProps({ value });
      expect(wrapper.find('.au-badge__content').exists()).toBe(false);
    }
    await wrapper.setProps({ value: '0', showZero: false });
    expect(wrapper.get('.au-badge__content').text()).toBe('0');
  });

  it('switches between dot and number and hides only the indicator', async () => {
    const wrapper = mount(Badge, {
      props: { value: 8, dot: true },
      slots: { default: () => h('button', 'Inbox') },
    });
    expect(wrapper.get('.au-badge__content').classes()).toContain('au-badge__content--dot');
    expect(wrapper.get('.au-badge__content').text()).toBe('');
    expect(wrapper.get('.au-badge__content').attributes('aria-label')).toBe('有新消息');
    await wrapper.setProps({ hidden: true });
    expect(wrapper.find('.au-badge__content').exists()).toBe(false);
    expect(wrapper.get('button').text()).toBe('Inbox');
    await wrapper.setProps({ hidden: false, dot: false });
    expect(wrapper.get('.au-badge__content').text()).toBe('8');
  });

  it('supports standalone text, custom content, colors, offsets and accessible labels', async () => {
    const standalone = mount(Badge, { props: { value: 'NEW', type: 'success' } });
    expect(standalone.classes()).not.toContain('au-badge--attached');
    expect(standalone.get('.au-badge__content').text()).toBe('NEW');
    expect(standalone.get('.au-badge__content').classes()).toContain('au-badge__content--success');
    const wrapper = mount(Badge, {
      props: { offset: [6, -3], color: '#7056a8', label: 'New feature' },
      slots: { default: () => h('button', 'Inbox'), content: () => h('b', 'HOT') },
    });
    const content = wrapper.get('.au-badge__content');
    expect(content.get('b').text()).toBe('HOT');
    expect(content.attributes('aria-label')).toBe('New feature');
    expect(content.attributes('style')).toContain('right: -6px');
    expect(content.attributes('style')).toContain('top: -3px');
    expect((content.element as HTMLElement).style.backgroundColor).toBe('rgb(112, 86, 168)');
    await wrapper.setProps({ dot: true });
    expect(wrapper.find('b').exists()).toBe(false);
    await wrapper.setProps({ hidden: true });
    expect(wrapper.find('.au-badge__content').exists()).toBe(false);
  });
});
