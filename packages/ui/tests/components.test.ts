import { describe, it, expect, vi, afterEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { h, nextTick } from 'vue';
import {
  Button,
  Input,
  Modal,
  HeaderMenu,
  Menu,
  QueryTable,
  Table,
  Tag,
  Carousel,
  Login,
  VerificationCode,
  Space,
  Icon,
  Layout,
  Scrollbar,
} from '../src/index';
afterEach(() => {
  document.body.innerHTML = '';
  document.body.style.overflow = '';
  vi.restoreAllMocks();
  vi.useRealTimers();
});
describe('Button and Input', () => {
  it('emits click and forwards slots/attributes', async () => {
    const wrapper = mount(Button, {
      attrs: { 'aria-label': 'save' },
      slots: { default: 'Save', icon: '+' },
      props: { type: 'primary', size: 'large' },
    });
    await wrapper.trigger('click');
    expect(wrapper.emitted('click')).toHaveLength(1);
    expect(wrapper.classes()).toContain('au-button--primary');
    expect(wrapper.attributes('aria-label')).toBe('save');
    expect(wrapper.text()).toBe('+Save');
    wrapper.unmount();
  });
  it.each([{ disabled: true }, { loading: true }])(
    'blocks disabled/loading actions %j',
    async (props) => {
      const wrapper = mount(Button, { props });
      await wrapper.trigger('click');
      expect(wrapper.emitted('click')).toBeUndefined();
      expect(wrapper.attributes('disabled')).toBeDefined();
      if (props.loading) expect(wrapper.find('.au-spinner').exists()).toBe(true);
      wrapper.unmount();
    },
  );
  it('keeps appearance type separate from native form behavior', async () => {
    const submitted = vi.fn((event: Event) => event.preventDefault());
    const reset = vi.fn((event: Event) => event.preventDefault());
    const wrapper = mount(
      {
        render: () =>
          h('form', { onSubmit: submitted, onReset: reset }, [
            h(Button, { type: 'primary' }, () => 'Save'),
            h(Button, { htmlType: 'submit' }, () => 'Submit'),
            h(Button, { htmlType: 'reset' }, () => 'Reset'),
          ]),
      },
      { attachTo: document.body },
    );
    const buttons = wrapper.findAll('button');
    expect(buttons[0].attributes('type')).toBe('button');
    buttons[0].element.click();
    expect(submitted).not.toHaveBeenCalled();
    buttons[1].element.click();
    expect(submitted).toHaveBeenCalledTimes(1);
    buttons[2].element.click();
    expect(reset).toHaveBeenCalledTimes(1);
    wrapper.unmount();
  });
  it('supports link targets and blocks navigation while disabled or loading', async () => {
    const wrapper = mount(Button, {
      props: { type: 'link', href: '/docs', target: '_blank' },
    });
    expect(wrapper.element.tagName).toBe('A');
    expect(wrapper.attributes('href')).toBe('/docs');
    expect(wrapper.attributes('target')).toBe('_blank');
    expect(wrapper.attributes('rel')).toContain('noopener');
    expect(wrapper.attributes('type')).toBeUndefined();
    for (const props of [{ disabled: true }, { disabled: false, loading: true }]) {
      await wrapper.setProps(props);
      const event = new MouseEvent('click', { bubbles: true, cancelable: true });
      wrapper.element.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(true);
      expect(wrapper.emitted('click')).toBeUndefined();
      expect(wrapper.attributes('href')).toBeUndefined();
      expect(wrapper.attributes('aria-disabled')).toBe('true');
      expect(wrapper.attributes('role')).toBe('link');
      expect(wrapper.attributes('tabindex')).toBe('-1');
    }
    await wrapper.setProps({ loading: false });
    expect(wrapper.attributes('href')).toBe('/docs');
    expect(wrapper.attributes('aria-disabled')).toBeUndefined();
    wrapper.unmount();
  });
  it('delays loading, cancels pending timers and restores the icon slot', async () => {
    vi.useFakeTimers();
    const wrapper = mount(Button, { props: { loading: { delay: 200 } }, slots: { icon: '+' } });
    expect(wrapper.attributes('disabled')).toBeUndefined();
    expect(wrapper.text()).toBe('+');
    await vi.advanceTimersByTimeAsync(199);
    expect(wrapper.find('.au-spinner').exists()).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(wrapper.find('.au-spinner').exists()).toBe(true);
    expect(wrapper.attributes('disabled')).toBeDefined();
    await wrapper.trigger('click');
    expect(wrapper.emitted('click')).toBeUndefined();
    await wrapper.setProps({ loading: false });
    expect(wrapper.text()).toBe('+');
    await wrapper.setProps({ loading: { delay: 200 } });
    await wrapper.setProps({ loading: false });
    await vi.advanceTimersByTimeAsync(300);
    expect(wrapper.find('.au-spinner').exists()).toBe(false);
    await wrapper.setProps({ loading: { delay: 200 } });
    wrapper.unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
  it('renders default state, emits input/change, and clears controlled input', async () => {
    const wrapper = mount(Input, {
      props: { label: 'Name', modelValue: 'Auro', error: 'Required', clearable: true },
      attrs: { id: 'name' },
      slots: { prefix: '@', suffix: '.' },
    });
    expect(wrapper.find('label').attributes('for')).toBe('name');
    expect(wrapper.find('input').attributes('aria-invalid')).toBe('true');
    await wrapper.find('input').setValue('New');
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['New']);
    expect(wrapper.emitted('change')?.[0]).toEqual(['New']);
    await wrapper.find('button').trigger('click');
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['']);
    expect(wrapper.find('[role="alert"]').text()).toBe('Required');
    wrapper.unmount();
  });
  it('handles optional labels and disabled clear', () => {
    const wrapper = mount(Input, { props: { modelValue: '', disabled: true } });
    expect(wrapper.find('label').exists()).toBe(false);
    expect(wrapper.find('button').exists()).toBe(false);
    expect(wrapper.find('input').attributes('aria-invalid')).toBeUndefined();
    wrapper.unmount();
  });
});
describe('Modal', () => {
  it('opens accessibly, confirms, traps focus, closes and restores body/focus', async () => {
    const trigger = document.createElement('button');
    document.body.append(trigger);
    trigger.focus();
    const wrapper = mount(Modal, {
      attachTo: document.body,
      props: { modelValue: true, title: 'Save' },
      slots: { default: 'Body' },
    });
    await nextTick();
    const dialog = document.querySelector<HTMLElement>('[role="dialog"]')!;
    expect(dialog.textContent).toContain('Save');
    expect(document.body.style.overflow).toBe('hidden');
    expect(document.activeElement).toBe(dialog);
    const buttons = dialog.querySelectorAll('button');
    buttons[buttons.length - 1].click();
    expect(wrapper.emitted('confirm')).toHaveLength(1);
    buttons[buttons.length - 1].focus();
    dialog.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }),
    );
    expect(document.activeElement).toBe(buttons[0]);
    buttons[0].focus();
    dialog.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true, cancelable: true }),
    );
    expect(document.activeElement).toBe(buttons[buttons.length - 1]);
    dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([false]);
    await wrapper.setProps({ modelValue: false });
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    expect(document.body.style.overflow).toBe('');
    expect(document.activeElement).toBe(trigger);
    wrapper.unmount();
  });
  it('supports mask policy, footer slot, string width and cleanup while open', async () => {
    const wrapper = mount(Modal, {
      attachTo: document.body,
      props: { modelValue: true, closeOnMask: false, width: '80vw' },
      slots: { footer: () => h('input', { 'aria-label': 'footer' }) },
    });
    await nextTick();
    const mask = document.querySelector<HTMLElement>('.au-modal-mask')!;
    mask.click();
    expect(wrapper.emitted('close')).toBeUndefined();
    await wrapper.setProps({ closeOnMask: true });
    mask.click();
    expect(wrapper.emitted('close')).toHaveLength(1);
    document.querySelector<HTMLButtonElement>('.au-modal__close')!.click();
    expect(wrapper.emitted('close')).toHaveLength(2);
    wrapper.unmount();
    expect(document.body.style.overflow).toBe('');
  });
  it('keeps scroll locked until all open modals unmount', async () => {
    const first = mount(Modal, { attachTo: document.body, props: { modelValue: true } });
    const second = mount(Modal, { attachTo: document.body, props: { modelValue: true } });
    await nextTick();
    first.unmount();
    expect(document.body.style.overflow).toBe('hidden');
    second.unmount();
    expect(document.body.style.overflow).toBe('');
  });
});
describe('HeaderMenu', () => {
  const items = [
    { key: 'home', label: 'Home' },
    {
      key: 'project',
      label: 'Projects',
      children: [
        { key: 'all', label: 'All' },
        { key: 'team', label: 'Team', children: [{ key: 'design', label: 'Design' }] },
        { key: 'blocked', label: 'Blocked', disabled: true },
      ],
    },
    { key: 'disabled', label: 'Disabled', disabled: true },
  ];
  const setup = () => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      left: 100,
      right: 250,
      top: 100,
      bottom: 156,
      width: 150,
      height: 56,
      x: 100,
      y: 100,
      toJSON: () => ({}),
    });
    return mount(HeaderMenu, {
      attachTo: document.body,
      props: { items },
      slots: { logo: 'Auro', user: 'User' },
    });
  };
  it('opens on hover, selects nested items and ignores disabled', async () => {
    const wrapper = setup();
    const buttons = wrapper.findAll('.au-header-menu__trigger');
    await buttons[1].trigger('mouseenter');
    expect(document.querySelector('[role="menu"]')).not.toBeNull();
    const submenu = document.querySelectorAll<HTMLButtonElement>('.au-dropdown__button')[1];
    submenu.dispatchEvent(new MouseEvent('mouseenter'));
    await nextTick();
    expect(document.querySelector('.au-submenu')).not.toBeNull();
    document.querySelector<HTMLButtonElement>('.au-submenu button')!.click();
    await nextTick();
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['design']);
    expect(document.querySelector('.au-dropdown-layer')).toBeNull();
    await buttons[2].trigger('mouseenter');
    expect(document.querySelector('.au-dropdown-layer')).toBeNull();
    await buttons[0].trigger('click');
    expect(wrapper.emitted('select')?.at(-1)).toEqual([items[0]]);
    wrapper.unmount();
  });
  it('opens with keyboard, moves focus and closes on escape and outside', async () => {
    const wrapper = setup();
    const trigger = wrapper.findAll('.au-header-menu__trigger')[1];
    await trigger.trigger('keydown', { key: 'ArrowDown' });
    await nextTick();
    const first = document.querySelector<HTMLButtonElement>('[role="menuitem"]')!;
    expect(document.activeElement).toBe(first);
    first.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }),
    );
    expect(document.activeElement?.textContent).toContain('Team');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await nextTick();
    expect(document.querySelector('[role="menu"]')).toBeNull();
    await trigger.trigger('click');
    await nextTick();
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    await nextTick();
    expect(document.querySelector('[role="menu"]')).toBeNull();
    wrapper.unmount();
  });
  it('updates scroll position and closes when the trigger leaves visible bounds', async () => {
    const wrapper = setup();
    await wrapper.findAll('.au-header-menu__trigger')[1].trigger('mouseenter');
    const popup = document.querySelector<HTMLElement>('.au-dropdown-layer')!;
    expect(popup.style.top).toBe('156px');
    const trigger = wrapper.findAll('.au-header-menu__trigger')[1].element;
    vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue({
      left: 110,
      right: 260,
      top: 120,
      bottom: 176,
      width: 150,
      height: 56,
      x: 110,
      y: 120,
      toJSON: () => ({}),
    });
    window.dispatchEvent(new Event('scroll'));
    await nextTick();
    expect(popup.style.top).toBe('176px');
    vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue({
      left: -300,
      right: -150,
      top: 0,
      bottom: 56,
      width: 150,
      height: 56,
      x: -300,
      y: 0,
      toJSON: () => ({}),
    });
    window.dispatchEvent(new Event('scroll'));
    await nextTick();
    expect(document.querySelector('.au-dropdown-layer')).toBeNull();
    wrapper.unmount();
  });
  it('keeps the hover bridge, closes after leave, and removes listeners', async () => {
    vi.useFakeTimers();
    const remove = vi.spyOn(window, 'removeEventListener');
    const wrapper = setup();
    const trigger = wrapper.findAll('.au-header-menu__trigger')[1];
    await trigger.trigger('mouseenter');
    await trigger.trigger('mouseleave');
    document.querySelector('.au-dropdown-layer')!.dispatchEvent(new MouseEvent('mouseenter'));
    await vi.advanceTimersByTimeAsync(200);
    expect(document.querySelector('.au-dropdown-layer')).not.toBeNull();
    document.querySelector('.au-dropdown-layer')!.dispatchEvent(new MouseEvent('mouseleave'));
    await vi.advanceTimersByTimeAsync(200);
    expect(document.querySelector('.au-dropdown-layer')).toBeNull();
    wrapper.unmount();
    expect(remove.mock.calls.some((args) => args[0] === 'scroll' && args[2] === true)).toBe(true);
    expect(remove.mock.calls.some((args) => args[0] === 'resize')).toBe(true);
  });
});
describe('data and business components', () => {
  it('sorts table values, emits row clicks and renders empty/loading slots', async () => {
    const wrapper = mount(Table, {
      props: {
        columns: [{ key: 'name', title: 'Name', sortable: true }],
        data: [
          { id: 2, name: 'B' },
          { id: 1, name: 'A' },
        ],
        caption: 'Items',
      },
    });
    await wrapper.find('th button').trigger('click');
    expect(wrapper.find('tbody tr').text()).toBe('A');
    await wrapper.find('tbody tr').trigger('click');
    expect(wrapper.emitted('rowClick')?.[0]).toEqual([{ id: 1, name: 'A' }]);
    await wrapper.find('th button').trigger('click');
    expect(wrapper.find('tbody tr').text()).toBe('B');
    await wrapper.setProps({ data: [] });
    expect(wrapper.text()).toContain('暂无数据');
    await wrapper.setProps({ loading: true });
    expect(wrapper.find('[role="status"]').text()).toContain('加载中');
    wrapper.unmount();
  });
  it('queries and resets data and handles pagination', async () => {
    const wrapper = mount(QueryTable, {
      props: {
        columns: [{ key: 'name', title: 'Name' }],
        data: [
          { id: 1, name: 'A' },
          { id: 2, name: 'B' },
        ],
        pageSize: 1,
      },
    });
    expect(wrapper.text()).toContain('1 / 2');
    await wrapper.findAll('button').at(-1)!.trigger('click');
    expect(wrapper.find('tbody').text()).toBe('B');
    await wrapper.find('input').setValue('A');
    await wrapper.find('form').trigger('submit');
    expect(wrapper.find('tbody').text()).toBe('A');
    expect(wrapper.emitted('search')?.[0]).toEqual(['A']);
    await wrapper
      .findAll('button')
      .find((button) => button.text() === '重置')!
      .trigger('click');
    expect(wrapper.emitted('reset')).toHaveLength(1);
    expect(wrapper.text()).toContain('共 2 条');
    wrapper.unmount();
  });
  it('expands sidebar menu and emits only actionable leaves', async () => {
    const wrapper = mount(Menu, {
      props: {
        items: [{ key: 'parent', label: 'Parent', children: [{ key: 'child', label: 'Child' }] }],
      },
    });
    await wrapper.find('button').trigger('click');
    await wrapper.findAll('button')[1].trigger('click');
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['child']);
    wrapper.unmount();
  });
  it('closes tags and changes carousel slides, including empty state', async () => {
    const tag = mount(Tag, {
      props: { closable: true, tone: 'success' },
      slots: { default: 'Done' },
    });
    await tag.find('button').trigger('click');
    expect(tag.emitted('close')).toHaveLength(1);
    tag.unmount();
    const carousel = mount(Carousel, {
      props: {
        items: [
          { key: 'a', title: 'A' },
          { key: 'b', title: 'B' },
        ],
      },
    });
    await carousel.find('[aria-label="下一张"]').trigger('click');
    expect(carousel.text()).toContain('B');
    await carousel.setProps({ items: [] });
    expect(carousel.text()).toContain('0 / 0');
    carousel.unmount();
  });
  it('validates login locally and emits typed credentials without network', async () => {
    const wrapper = mount(Login);
    await wrapper.trigger('submit');
    expect(wrapper.text()).toContain('请输入用户名');
    const inputs = wrapper.findAll('input');
    await inputs[0].setValue(' auro ');
    await inputs[1].setValue('secret');
    expect(wrapper.get('button').attributes('type')).toBe('submit');
    await wrapper.trigger('submit');
    expect(wrapper.emitted('submit')?.[0]).toEqual([{ username: 'auro', password: 'secret' }]);
    wrapper.unmount();
  });
  it('refreshes independent demo verification codes and exposes validation', async () => {
    const wrapper = mount(VerificationCode);
    await nextTick();
    const code = wrapper.text();
    expect(code).toMatch(/^\d{4}$/);
    const vm = wrapper.vm as unknown as {
      validate: (value: string) => boolean;
      refresh: () => void;
    };
    expect(vm.validate(code)).toBe(true);
    expect(vm.validate('bad')).toBe(false);
    expect(wrapper.findAll('.au-verification-code__dots circle')).toHaveLength(28);
    expect(wrapper.findAll('.au-verification-code__lines path')).toHaveLength(4);
    expect(wrapper.find('svg').attributes('aria-hidden')).toBe('true');
    const lines = wrapper.find('.au-verification-code__lines').html();
    await wrapper.trigger('click');
    expect(wrapper.emitted('change')).toHaveLength(2);
    expect(wrapper.find('.au-verification-code__lines').html()).not.toBe(lines);
    await wrapper.setProps({ length: 6 });
    vm.refresh();
    await nextTick();
    expect(wrapper.findAll('text')).toHaveLength(6);
    expect(wrapper.findAll('.au-verification-code__dots circle')).toHaveLength(42);
    expect(vm.validate(wrapper.text())).toBe(true);
    const currentCode = wrapper.text();
    const changes = wrapper.emitted('change')?.length;
    await wrapper.setProps({ showLines: false });
    expect(wrapper.findAll('path')).toHaveLength(0);
    expect(wrapper.findAll('circle')).toHaveLength(42);
    await wrapper.setProps({ showLines: true, showDots: false });
    expect(wrapper.findAll('path')).toHaveLength(4);
    expect(wrapper.findAll('circle')).toHaveLength(0);
    await wrapper.setProps({ showLines: false });
    expect(wrapper.findAll('path')).toHaveLength(0);
    expect(wrapper.text()).toBe(currentCode);
    expect(vm.validate(currentCode)).toBe(true);
    expect(wrapper.emitted('change')).toHaveLength(changes!);
    wrapper.unmount();
  });
  it('renders layout, spacing, icons and scroll regions without global scripts', () => {
    const layout = mount(Layout, {
      slots: { header: 'Header', aside: 'Aside', default: 'Main', footer: 'Footer' },
    });
    expect(layout.text()).toContain('Main');
    layout.unmount();
    for (const component of [Space, Icon, Scrollbar]) {
      const wrapper = mount(component);
      expect(wrapper.exists()).toBe(true);
      wrapper.unmount();
    }
  });
});
