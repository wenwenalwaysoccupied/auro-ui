import {
  defineComponent,
  h,
  ref,
  Teleport,
  nextTick,
  onMounted,
  onUnmounted,
  watch,
  useId,
  type PropType,
  type VNode,
} from 'vue';
import { chevron } from '../internal/chevron.js';
import { installable, type MenuItem } from './shared.js';
export const HeaderMenu = installable(
  defineComponent({
    name: 'AuHeaderMenu',
    props: {
      items: { type: Array as PropType<MenuItem[]>, default: () => [] },
      modelValue: { type: String, default: '' },
      label: { type: String, default: '主导航' },
    },
    emits: { 'update:modelValue': (_key: string) => true, select: (_item: MenuItem) => true },
    setup(props, { emit, slots }) {
      const menuId = useId();
      const header = ref<HTMLElement>();
      const scroller = ref<HTMLElement>();
      const popup = ref<HTMLElement>();
      const opened = ref<MenuItem>();
      const path = ref<string[]>([]);
      const position = ref({ left: 0, top: 0 });
      const overflow = ref(false);
      const scrollStart = ref(true);
      const scrollEnd = ref(false);
      let observer: ResizeObserver | undefined;
      let trigger: HTMLElement | null = null;
      let timer: ReturnType<typeof setTimeout> | undefined;
      const close = () => {
        clearTimeout(timer);
        opened.value = undefined;
        path.value = [];
      };
      const cancelClose = () => clearTimeout(timer);
      const scheduleClose = () => {
        clearTimeout(timer);
        timer = setTimeout(close, 180);
      };
      const syncOverflow = () => {
        const container = scroller.value;
        if (!container) return;
        overflow.value = container.scrollWidth > container.clientWidth + 1;
        scrollStart.value = container.scrollLeft <= 1;
        scrollEnd.value = container.scrollLeft + container.clientWidth >= container.scrollWidth - 1;
      };
      const fitSubmenus = () => {
        for (const menu of popup.value?.querySelectorAll<HTMLElement>('.au-submenu') ?? []) {
          const anchor = menu.previousElementSibling?.getBoundingClientRect();
          if (!anchor) continue;
          const rect = menu.getBoundingClientRect();
          const width = rect.width || 210;
          const height = menu.offsetHeight;
          const right = anchor.right + 4;
          menu.style.left = `${Math.max(8, Math.min(right + width <= innerWidth - 8 ? right : anchor.left - width - 4, innerWidth - width - 8))}px`;
          menu.style.top = `${Math.max(8, Math.min(anchor.top - 6, innerHeight - height - 8))}px`;
        }
      };
      const updatePosition = () => {
        if (!opened.value || !trigger) return;
        if (!trigger.isConnected) {
          close();
          return;
        }
        const target = trigger.getBoundingClientRect();
        const visible = { left: 0, right: innerWidth, top: 0, bottom: innerHeight };
        let parent = scroller.value as HTMLElement | null;
        let escapesOverflow = false;
        while (parent) {
          const style = getComputedStyle(parent);
          const rect = parent.getBoundingClientRect();
          // A fixed ancestor escapes overflow clipping until a transform/filter
          // establishes its containing block. Its own scroll viewport still clips.
          const containsFixed =
            (style.transform && style.transform !== 'none') ||
            (style.perspective && style.perspective !== 'none') ||
            (style.filter && style.filter !== 'none') ||
            /transform|perspective|filter/.test(style.willChange) ||
            /paint|layout|strict|content/.test(style.contain);
          if (escapesOverflow && containsFixed) escapesOverflow = false;
          if (!escapesOverflow && /auto|scroll|hidden|clip/.test(style.overflowX)) {
            visible.left = Math.max(visible.left, rect.left);
            visible.right = Math.min(visible.right, rect.right);
          }
          if (!escapesOverflow && /auto|scroll|hidden|clip/.test(style.overflowY)) {
            visible.top = Math.max(visible.top, rect.top);
            visible.bottom = Math.min(visible.bottom, rect.bottom);
          }
          if (style.position === 'fixed') escapesOverflow = true;
          parent = parent.parentElement;
        }
        if (
          target.right <= visible.left ||
          target.left >= visible.right ||
          target.bottom <= visible.top ||
          target.top >= visible.bottom
        ) {
          close();
          return;
        }
        const menuHeight = popup.value?.firstElementChild?.getBoundingClientRect().height ?? 0;
        const below = innerHeight - target.bottom;
        const above = target.top;
        const top =
          menuHeight + 5 > below && above > below ? target.top - menuHeight - 5 : target.bottom;
        position.value = {
          left: Math.max(8, Math.min(target.left, innerWidth - 228)),
          top: Math.max(8, Math.min(top, innerHeight - menuHeight - 5)),
        };
        void nextTick(fitSubmenus);
      };
      const resize = () => {
        void nextTick(() => {
          syncOverflow();
          updatePosition();
        });
      };
      const open = (item: MenuItem, target: HTMLElement) => {
        cancelClose();
        if (item.disabled) return;
        if (!item.children?.length) {
          close();
          return;
        }
        trigger = target;
        opened.value = item;
        path.value = [];
        updatePosition();
      };
      const select = (item: MenuItem) => {
        if (item.disabled) return;
        emit('update:modelValue', item.key);
        emit('select', item);
        const restore = popup.value?.contains(document.activeElement);
        close();
        if (restore) trigger?.focus();
      };
      const outside = (event: PointerEvent) => {
        const target = event.target as Node;
        if (!header.value?.contains(target) && !popup.value?.contains(target)) close();
      };
      const escape = (event: KeyboardEvent) => {
        if (event.key === 'Escape' && opened.value && !event.defaultPrevented) {
          close();
          trigger?.focus();
        }
      };
      const focusFirst = (last = false) => {
        void nextTick(() => {
          const items = popup.value?.querySelectorAll<HTMLElement>(
            ':scope > ul > li > [role="menuitem"]:not(:disabled)',
          );
          (last ? items?.[items.length - 1] : items?.[0])?.focus();
        });
      };
      const focusOut = () => {
        void nextTick(() => {
          const target = document.activeElement;
          if (!header.value?.contains(target) && !popup.value?.contains(target)) close();
        });
      };
      const moveFocus = (event: KeyboardEvent) => {
        const current = event.target as HTMLElement;
        const container = current.parentElement?.parentElement;
        if (!container) return;
        const buttons = Array.from(
          container.querySelectorAll<HTMLButtonElement>(':scope > li > button'),
        ).filter((button) => !button.disabled);
        const index = buttons.indexOf(current as HTMLButtonElement);
        if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
          event.preventDefault();
          const next =
            event.key === 'Home'
              ? 0
              : event.key === 'End'
                ? buttons.length - 1
                : (index + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length;
          buttons[next]?.focus();
        }
        if (event.key === 'ArrowRight' && current.getAttribute('aria-haspopup')) {
          event.preventDefault();
          current.dispatchEvent(new MouseEvent('mouseenter'));
          void nextTick(() =>
            current.nextElementSibling
              ?.querySelector<HTMLElement>('[role="menuitem"]:not(:disabled)')
              ?.focus(),
          );
        }
        if (event.key === 'ArrowLeft' && container.classList.contains('au-submenu')) {
          event.preventDefault();
          (container.previousElementSibling as HTMLElement | null)?.focus();
          path.value = path.value.slice(0, -1);
        }
      };
      watch(
        () => path.value.join('/'),
        () => {
          void nextTick(fitSubmenus);
        },
      );
      watch(opened, () => {
        void nextTick(updatePosition);
      });
      watch(
        () => props.items,
        () => {
          if (opened.value && !props.items.some((item) => item === opened.value && !item.disabled))
            close();
          resize();
        },
        { deep: true },
      );
      onMounted(() => {
        syncOverflow();
        if (typeof ResizeObserver !== 'undefined') {
          observer = new ResizeObserver(resize);
          if (header.value) observer.observe(header.value);
          if (scroller.value) observer.observe(scroller.value);
        }
        window.addEventListener('scroll', updatePosition, { capture: true, passive: true });
        window.addEventListener('resize', resize);
        document.addEventListener('pointerdown', outside);
        document.addEventListener('keydown', escape);
      });
      onUnmounted(() => {
        observer?.disconnect();
        clearTimeout(timer);
        window.removeEventListener('scroll', updatePosition, true);
        window.removeEventListener('resize', resize);
        document.removeEventListener('pointerdown', outside);
        document.removeEventListener('keydown', escape);
      });
      const renderItems = (items: MenuItem[], depth = 0): VNode[] =>
        items.map((item) =>
          h('li', { class: 'au-dropdown__item', role: 'none', key: item.key }, [
            h(
              'button',
              {
                type: 'button',
                role: 'menuitem',
                disabled: item.disabled,
                class: ['au-dropdown__button', { 'au-is-active': props.modelValue === item.key }],
                'aria-haspopup': item.children?.length ? 'menu' : undefined,
                'aria-expanded': item.children?.length ? path.value[depth] === item.key : undefined,
                onMouseenter: () => {
                  if (item.disabled) return;
                  path.value = [...path.value.slice(0, depth), item.key];
                },
                onFocus: () => {
                  if (item.disabled) return;
                  path.value = [...path.value.slice(0, depth), item.key];
                },
                onClick: (event: MouseEvent) => {
                  if (item.disabled) return;
                  if (item.children?.length) {
                    path.value = [...path.value.slice(0, depth), item.key];
                    const button = event.currentTarget as HTMLElement;
                    void nextTick(() =>
                      button.nextElementSibling
                        ?.querySelector<HTMLElement>('[role="menuitem"]:not(:disabled)')
                        ?.focus(),
                    );
                  } else select(item);
                },
              },
              [item.label, item.children?.length ? chevron('right') : null],
            ),
            item.children?.length && path.value[depth] === item.key
              ? h(
                  'ul',
                  { class: ['au-dropdown', 'au-submenu'], role: 'menu', 'aria-label': item.label },
                  renderItems(item.children, depth + 1),
                )
              : null,
          ]),
        );
      return () =>
        h(
          'nav',
          { class: 'au-header-menu', ref: header, 'aria-label': props.label, onFocusout: focusOut },
          [
            slots.logo ? h('div', { class: 'au-header-menu__logo' }, slots.logo()) : null,
            h(
              'button',
              {
                class: 'au-header-menu__scroll',
                type: 'button',
                'aria-label': '向左滚动导航',
                hidden: !overflow.value,
                disabled: scrollStart.value,
                onClick: () => scroller.value?.scrollBy({ left: -240, behavior: 'smooth' }),
              },
              chevron('left'),
            ),
            h(
              'div',
              { class: 'au-header-menu__items', ref: scroller, onScroll: syncOverflow },
              props.items.map((item) =>
                h(
                  'button',
                  {
                    key: item.key,
                    type: 'button',
                    disabled: item.disabled,
                    class: [
                      'au-header-menu__trigger',
                      {
                        'au-is-active':
                          props.modelValue === item.key || opened.value?.key === item.key,
                      },
                    ],
                    'aria-haspopup': item.children?.length ? 'menu' : undefined,
                    'aria-controls': opened.value?.key === item.key ? menuId : undefined,
                    'aria-expanded': item.children?.length
                      ? opened.value?.key === item.key
                      : undefined,
                    onMouseenter: (event: MouseEvent) =>
                      open(item, event.currentTarget as HTMLElement),
                    onMouseleave: scheduleClose,
                    onClick: (event: MouseEvent) =>
                      item.children?.length
                        ? (open(item, event.currentTarget as HTMLElement), focusFirst())
                        : select(item),
                    onKeydown: (event: KeyboardEvent) => {
                      if (item.disabled) return;
                      const current = event.currentTarget as HTMLElement;
                      if (['ArrowDown', 'ArrowUp'].includes(event.key) && item.children?.length) {
                        event.preventDefault();
                        open(item, current);
                        focusFirst(event.key === 'ArrowUp');
                      }
                      if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
                        event.preventDefault();
                        const items = Array.from(
                          scroller.value?.querySelectorAll<HTMLButtonElement>(
                            'button:not(:disabled)',
                          ) ?? [],
                        );
                        const index = items.indexOf(current as HTMLButtonElement);
                        const next =
                          event.key === 'Home'
                            ? 0
                            : event.key === 'End'
                              ? items.length - 1
                              : (index + (event.key === 'ArrowRight' ? 1 : -1) + items.length) %
                                items.length;
                        close();
                        items[next]?.focus();
                      }
                    },
                  },
                  [
                    item.label,
                    item.children?.length
                      ? h('span', { class: 'au-header-menu__chevron' }, [chevron('down', 14)])
                      : null,
                  ],
                ),
              ),
            ),
            h(
              'button',
              {
                class: 'au-header-menu__scroll',
                type: 'button',
                'aria-label': '向右滚动导航',
                hidden: !overflow.value,
                disabled: scrollEnd.value,
                onClick: () => scroller.value?.scrollBy({ left: 240, behavior: 'smooth' }),
              },
              chevron('right'),
            ),
            slots.user ? h('div', { class: 'au-header-menu__user' }, slots.user()) : null,
            opened.value
              ? h(
                  Teleport,
                  { to: 'body' },
                  h(
                    'div',
                    {
                      class: 'au-dropdown-layer',
                      ref: popup,
                      style: { left: `${position.value.left}px`, top: `${position.value.top}px` },
                      onMouseenter: cancelClose,
                      onMouseleave: scheduleClose,
                      onFocusout: focusOut,
                      onKeydown: moveFocus,
                    },
                    [
                      h(
                        'ul',
                        {
                          id: menuId,
                          class: 'au-dropdown',
                          role: 'menu',
                          'aria-label': opened.value.label,
                        },
                        renderItems(opened.value.children ?? []),
                      ),
                    ],
                  ),
                )
              : null,
          ],
        );
    },
  }),
  'AuHeaderMenu',
);
