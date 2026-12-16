import {
  defineComponent,
  h,
  ref,
  computed,
  watch,
  nextTick,
  useId,
  type PropType,
  type VNode,
} from 'vue';
import { chevron } from '../internal/chevron.js';
import { installable, type MenuItem } from './shared.js';

export const Menu = installable(
  defineComponent({
    name: 'AuMenu',
    props: {
      items: { type: Array as PropType<MenuItem[]>, default: () => [] },
      modelValue: { type: String, default: '' },
      expandedKeys: { type: Array as PropType<string[]>, default: undefined },
      defaultExpandedKeys: { type: Array as PropType<string[]>, default: () => [] },
      label: { type: String, default: '侧边导航' },
    },
    emits: {
      'update:modelValue': (_key: string) => true,
      select: (_item: MenuItem) => true,
      'update:expandedKeys': (_keys: string[]) => true,
    },
    setup(props, { emit, slots }) {
      const id = useId();
      const root = ref<HTMLElement>();
      const internal = ref([...props.defaultExpandedKeys]);
      const expanded = computed(() => props.expandedKeys ?? internal.value);
      const buttons = new Map<string, HTMLElement>();
      const changeExpanded = (keys: string[]) => {
        internal.value = keys;
        emit('update:expandedKeys', keys);
      };
      const toggle = (item: MenuItem, state = !expanded.value.includes(item.key)) => {
        if (item.disabled) return;
        changeExpanded(
          state
            ? [...new Set([...expanded.value, item.key])]
            : expanded.value.filter((key) => key !== item.key),
        );
      };
      watch(
        () => [props.modelValue, props.items] as const,
        () => {
          if (props.expandedKeys !== undefined) return;
          const ancestors = (items: MenuItem[], parents: string[] = []): string[] | undefined => {
            for (const item of items) {
              if (item.key === props.modelValue) return parents;
              const found = item.children && ancestors(item.children, [...parents, item.key]);
              if (found) return found;
            }
          };
          internal.value = [...new Set([...internal.value, ...(ancestors(props.items) ?? [])])];
        },
        { immediate: true },
      );
      const focusChild = (item: MenuItem) => {
        const child = item.children?.find((child) => !child.disabled);
        if (child) void nextTick(() => buttons.get(child.key)?.focus());
      };
      const keyboard = (event: KeyboardEvent, item: MenuItem, parent?: MenuItem) => {
        if (item.disabled) return;
        const visible = Array.from(
          root.value?.querySelectorAll<HTMLButtonElement>('.au-menu__button:not(:disabled)') ?? [],
        );
        const index = visible.indexOf(event.currentTarget as HTMLButtonElement);
        let next: number | undefined;
        if (event.key === 'ArrowDown') next = (index + 1) % visible.length;
        if (event.key === 'ArrowUp') next = (index - 1 + visible.length) % visible.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = visible.length - 1;
        if (next !== undefined) {
          event.preventDefault();
          visible[next]?.focus();
        }
        if (event.key === 'ArrowRight' && item.children?.length) {
          event.preventDefault();
          if (!expanded.value.includes(item.key)) toggle(item, true);
          else focusChild(item);
        }
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          if (item.children?.length && expanded.value.includes(item.key)) toggle(item, false);
          else if (parent) buttons.get(parent.key)?.focus();
        }
      };
      const render = (items: MenuItem[], parent?: MenuItem): VNode[] =>
        items.map((item) => {
          const hasChildren = !!item.children?.length;
          const opened = expanded.value.includes(item.key);
          const childId = `${id}-${encodeURIComponent(item.key)}`;
          return h('li', { key: item.key, class: 'au-menu__item' }, [
            h(
              'button',
              {
                ref: (value) => {
                  if (value) buttons.set(item.key, value as HTMLElement);
                  else buttons.delete(item.key);
                },
                type: 'button',
                class: ['au-menu__button', { 'au-is-active': props.modelValue === item.key }],
                disabled: item.disabled,
                'aria-expanded': hasChildren ? opened : undefined,
                'aria-controls': hasChildren && opened ? childId : undefined,
                'aria-current': props.modelValue === item.key ? 'page' : undefined,
                onKeydown: (event: KeyboardEvent) => keyboard(event, item, parent),
                onClick: () => {
                  if (item.disabled) return;
                  if (hasChildren) toggle(item);
                  else {
                    emit('update:modelValue', item.key);
                    emit('select', item);
                  }
                },
              },
              [
                slots.item?.({ item, active: props.modelValue === item.key, expanded: opened }) ??
                  item.label,
                hasChildren
                  ? h(
                      'span',
                      {
                        'aria-hidden': 'true',
                        class: 'au-menu__arrow',
                        style: { transform: opened ? 'rotate(90deg)' : undefined },
                      },
                      chevron('right'),
                    )
                  : null,
              ],
            ),
            hasChildren && opened && !item.disabled
              ? h('ul', { id: childId, class: 'au-menu__children' }, render(item.children!, item))
              : null,
          ]);
        });
      return () =>
        h(
          'nav',
          { class: 'au-menu', ref: root, 'aria-label': props.label },
          h('ul', { class: 'au-menu__list' }, render(props.items)),
        );
    },
  }),
  'AuMenu',
);
