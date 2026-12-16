import { defineComponent, h, Teleport, useId, type PropType } from 'vue';
import { installable } from './shared.js';
import { chevron } from '../internal/chevron.js';
import { useFloatingPanel } from '../internal/floating-panel.js';
export interface DropdownItem {
  key: string;
  label: string;
  disabled?: boolean;
  danger?: boolean;
  divided?: boolean;
}
export const Dropdown = installable(
  defineComponent({
    name: 'AuDropdown',
    props: {
      items: { type: Array as PropType<DropdownItem[]>, default: () => [] },
      label: { type: String, default: '更多操作' },
      disabled: Boolean,
    },
    emits: { select: (_item: DropdownItem) => true },
    setup(props, { emit, slots }) {
      const id = useId();
      const { anchor, panel, open, position, show, close } = useFloatingPanel(() => props.disabled);
      const expand = async (last = false) => {
        await show();
        const buttons = panel.value?.querySelectorAll<HTMLButtonElement>(
          '[role="menuitem"]:not(:disabled)',
        );
        (last ? buttons?.[buttons.length - 1] : buttons?.[0])?.focus();
      };
      return () =>
        h('span', { class: 'au-dropdown-control' }, [
          h(
            'button',
            {
              ref: anchor,
              type: 'button',
              class: 'au-dropdown-control__trigger',
              disabled: props.disabled,
              'aria-haspopup': 'menu',
              'aria-expanded': open.value,
              'aria-controls': open.value ? id : undefined,
              onClick: () => (open.value ? close() : void expand()),
              onKeydown: (event: KeyboardEvent) => {
                if (['ArrowDown', 'ArrowUp'].includes(event.key)) {
                  event.preventDefault();
                  void expand(event.key === 'ArrowUp');
                }
              },
            },
            [slots.default?.() ?? props.label, chevron('down', 14)],
          ),
          open.value
            ? h(
                Teleport,
                { to: 'body' },
                h(
                  'div',
                  {
                    id,
                    ref: panel,
                    role: 'menu',
                    'aria-label': props.label,
                    class: 'au-dropdown-control__panel',
                    style: position.value,
                    onKeydown: (event: KeyboardEvent) => {
                      if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
                      event.preventDefault();
                      const buttons = Array.from(
                        panel.value?.querySelectorAll<HTMLButtonElement>(
                          '[role="menuitem"]:not(:disabled)',
                        ) ?? [],
                      );
                      const index = buttons.indexOf(event.target as HTMLButtonElement);
                      const next =
                        event.key === 'Home'
                          ? 0
                          : event.key === 'End'
                            ? buttons.length - 1
                            : (index + (event.key === 'ArrowUp' ? -1 : 1) + buttons.length) %
                              buttons.length;
                      buttons[next]?.focus();
                    },
                  },
                  props.items.length
                    ? props.items.map((item) =>
                        h(
                          'button',
                          {
                            key: item.key,
                            type: 'button',
                            role: 'menuitem',
                            tabindex: -1,
                            disabled: item.disabled,
                            class: [
                              'au-dropdown-control__item',
                              {
                                'au-dropdown-control__item--danger': item.danger,
                                'au-dropdown-control__item--divided': item.divided,
                              },
                            ],
                            onClick: () => {
                              if (item.disabled) return;
                              emit('select', item);
                              close(true);
                            },
                          },
                          slots.item?.({ item }) ?? item.label,
                        ),
                      )
                    : h('span', { class: 'au-dropdown-control__empty' }, '暂无操作'),
                ),
              )
            : null,
        ]);
    },
  }),
  'AuDropdown',
);
