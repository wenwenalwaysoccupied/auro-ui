import { computed, defineComponent, h, ref, useId, type PropType } from 'vue';
import { Icon } from './icon.js';
import { installable } from './shared.js';

export type CollapseKey = string | number;
export interface CollapseItem {
  key: CollapseKey;
  title: string;
  content?: string;
  disabled?: boolean;
}
export const Collapse = installable(
  defineComponent({
    name: 'AuCollapse',
    props: {
      modelValue: { type: Array as PropType<CollapseKey[]>, default: () => [] },
      items: { type: Array as PropType<CollapseItem[]>, default: () => [] },
      accordion: Boolean,
      disabled: Boolean,
    },
    emits: {
      'update:modelValue': (_keys: CollapseKey[]) => true,
      change: (_keys: CollapseKey[]) => true,
    },
    setup(props, { emit, slots }) {
      const id = useId();
      const root = ref<HTMLDivElement>();
      const opened = computed(() => {
        const keys = [...new Set(props.modelValue)].filter((key) =>
          props.items.some((item) => item.key === key),
        );
        return props.accordion ? keys.slice(0, 1) : keys;
      });
      const toggle = (item: CollapseItem) => {
        if (props.disabled || item.disabled) return;
        const keys = opened.value.includes(item.key)
          ? opened.value.filter((key) => key !== item.key)
          : props.accordion
            ? [item.key]
            : [...opened.value, item.key];
        emit('update:modelValue', keys);
        emit('change', keys);
      };
      const keydown = (event: KeyboardEvent) => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
        const buttons = Array.from(
          root.value?.querySelectorAll<HTMLButtonElement>('.au-collapse__trigger:not(:disabled)') ??
            [],
        ).filter((button) => button.closest('.au-collapse') === root.value);
        const index = buttons.indexOf(event.currentTarget as HTMLButtonElement);
        if (index < 0) return;
        event.preventDefault();
        const target =
          event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? buttons.length - 1
              : (index + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length;
        buttons[target]?.focus();
      };
      return () =>
        h(
          'div',
          { ref: root, class: 'au-collapse' },
          props.items.map((item) => {
            const expanded = opened.value.includes(item.key);
            const key = `${id}-${encodeURIComponent(`${typeof item.key}:${item.key}`)}`;
            return h('div', { class: 'au-collapse__item', key: `${typeof item.key}:${item.key}` }, [
              h(
                'button',
                {
                  id: `${key}-trigger`,
                  class: 'au-collapse__trigger',
                  type: 'button',
                  'aria-expanded': expanded,
                  'aria-controls': `${key}-panel`,
                  disabled: props.disabled || item.disabled,
                  onClick: () => toggle(item),
                  onKeydown: keydown,
                },
                [
                  h(Icon, {
                    name: 'chevron-right',
                    size: 16,
                    class: ['au-collapse__icon', { 'au-collapse__icon--expanded': expanded }],
                  }),
                  h(
                    'span',
                    { class: 'au-collapse__title' },
                    slots.title?.({ item, expanded }) ?? item.title,
                  ),
                ],
              ),
              h(
                'div',
                {
                  id: `${key}-panel`,
                  class: 'au-collapse__panel',
                  hidden: !expanded,
                  role: 'region',
                  'aria-labelledby': `${key}-trigger`,
                },
                slots.content?.({ item, expanded }) ?? item.content,
              ),
            ]);
          }),
        );
    },
  }),
  'AuCollapse',
);
