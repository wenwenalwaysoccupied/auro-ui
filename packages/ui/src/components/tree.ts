import { computed, defineComponent, h, nextTick, ref, type PropType, type VNode } from 'vue';
import { installable, type ChoiceValue } from './shared.js';
import { Checkbox } from './checkbox.js';
import { chevron } from '../internal/chevron.js';
import {
  flattenTree,
  checkableLeaves,
  treeCheckState,
  type TreeNode,
  type FlatTreeNode,
} from '../internal/tree-data.js';
export type { TreeNode } from '../internal/tree-data.js';
export const Tree = installable(
  defineComponent({
    name: 'AuTree',
    props: {
      data: { type: Array as PropType<TreeNode[]>, default: () => [] },
      modelValue: { type: [String, Number] as PropType<ChoiceValue>, default: undefined },
      checkedKeys: { type: Array as PropType<ChoiceValue[]>, default: () => [] },
      expandedKeys: { type: Array as PropType<ChoiceValue[]>, default: undefined },
      defaultExpandedKeys: { type: Array as PropType<ChoiceValue[]>, default: () => [] },
      checkable: Boolean,
      checkStrictly: Boolean,
      filterable: Boolean,
      disabled: Boolean,
      label: { type: String, default: '树形列表' },
      emptyText: { type: String, default: '暂无节点' },
    },
    emits: {
      'update:modelValue': (_key: ChoiceValue) => true,
      select: (_node: TreeNode) => true,
      'update:checkedKeys': (_keys: ChoiceValue[]) => true,
      check: (_keys: ChoiceValue[], _node: TreeNode) => true,
      'update:expandedKeys': (_keys: ChoiceValue[]) => true,
    },
    setup(props, { emit, slots }) {
      const localExpanded = ref([...props.defaultExpandedKeys]);
      const expanded = computed(() => props.expandedKeys ?? localExpanded.value);
      const flat = computed(() => flattenTree(props.data, undefined, 1, props.disabled));
      const root = ref<HTMLElement>();
      const focused = ref<ChoiceValue>();
      const query = ref('');
      const matches = computed(() => {
        const result = new Set<ChoiceValue>();
        const visit = (nodes: TreeNode[]): boolean => {
          let found = false;
          for (const node of nodes) {
            const children = visit(node.children ?? []);
            if (
              children ||
              node.label.toLocaleLowerCase().includes(query.value.toLocaleLowerCase())
            ) {
              result.add(node.key);
              found = true;
            }
          }
          return found;
        };
        visit(props.data);
        return result;
      });
      const visible = computed(() =>
        flat.value.filter((item) => {
          if (query.value) return matches.value.has(item.node.key);
          let parent = item.parent;
          while (parent !== undefined) {
            if (!expanded.value.includes(parent)) return false;
            parent = flat.value.find((item) => item.node.key === parent)?.parent;
          }
          return true;
        }),
      );
      const checked = computed(() =>
        treeCheckState(flat.value, props.checkedKeys, props.checkStrictly),
      );
      const toggle = (item: FlatTreeNode, force = !expanded.value.includes(item.node.key)) => {
        if (item.disabled) return;
        const keys = force
          ? [...new Set([...expanded.value, item.node.key])]
          : expanded.value.filter((key) => key !== item.node.key);
        localExpanded.value = keys;
        emit('update:expandedKeys', keys);
      };
      const select = (item: FlatTreeNode) => {
        if (item.disabled) return;
        emit('update:modelValue', item.node.key);
        emit('select', item.node);
      };
      const check = (item: FlatTreeNode, value: boolean) => {
        if (item.disabled) return;
        let keys: ChoiceValue[];
        if (props.checkStrictly)
          keys = value
            ? [...new Set([...props.checkedKeys, item.node.key])]
            : props.checkedKeys.filter((key) => key !== item.node.key);
        else {
          const leaves = new Set(checked.value.leaves);
          for (const key of checkableLeaves(item.node)) {
            if (value) leaves.add(key);
            else leaves.delete(key);
          }
          const preserved = props.checkedKeys.filter((key) => {
            const entry = flat.value.find((item) => item.node.key === key);
            return !entry || entry.disabled;
          });
          keys = [
            ...new Set([
              ...preserved,
              ...flat.value
                .filter(
                  (entry) =>
                    !entry.disabled &&
                    checkableLeaves(entry.node).length &&
                    checkableLeaves(entry.node).every((key) => leaves.has(key)),
                )
                .map((entry) => entry.node.key),
            ]),
          ];
        }
        emit('update:checkedKeys', keys);
        emit('check', keys, item.node);
      };
      const focus = async (key: ChoiceValue | undefined) => {
        if (key === undefined || flat.value.find((item) => item.node.key === key)?.disabled) return;
        focused.value = key;
        await nextTick();
        const index = visible.value.findIndex((item) => item.node.key === key);
        root.value?.querySelectorAll<HTMLElement>('[role="treeitem"]')[index]?.focus();
      };
      const keyboard = (event: KeyboardEvent, item: FlatTreeNode) => {
        const entries = visible.value.filter((item) => !item.disabled);
        const index = entries.indexOf(item);
        const branch = !!item.node.children?.length;
        if (
          ![
            'ArrowDown',
            'ArrowUp',
            'ArrowRight',
            'ArrowLeft',
            'Home',
            'End',
            'Enter',
            ' ',
          ].includes(event.key)
        )
          return;
        if (['Enter', ' '].includes(event.key) && event.target !== event.currentTarget) return;
        event.preventDefault();
        event.stopPropagation();
        if (item.disabled) return;
        if (event.key === 'Enter') select(item);
        if (event.key === ' ') {
          if (props.checkable) check(item, !checked.value.state(item).checked);
          else select(item);
        }
        if (event.key === 'ArrowDown')
          void focus(entries[Math.min(index + 1, entries.length - 1)]?.node.key);
        if (event.key === 'ArrowUp') void focus(entries[Math.max(0, index - 1)]?.node.key);
        if (event.key === 'Home') void focus(entries[0]?.node.key);
        if (event.key === 'End') void focus(entries.at(-1)?.node.key);
        if (event.key === 'ArrowRight' && branch) {
          if (!expanded.value.includes(item.node.key) && !query.value) toggle(item, true);
          else void focus(entries.find((entry) => entry.parent === item.node.key)?.node.key);
        }
        if (event.key === 'ArrowLeft') {
          if (branch && expanded.value.includes(item.node.key) && !query.value) toggle(item, false);
          else void focus(item.parent);
        }
      };
      const render = (nodes: TreeNode[]): VNode[] =>
        nodes
          .filter((node) => visible.value.some((item) => item.node.key === node.key))
          .map((node) => {
            const item = flat.value.find((item) => item.node === node)!;
            const opened = !!query.value || expanded.value.includes(node.key);
            const state = checked.value.state(item);
            const tabKey = visible.value.some(
              (item) => item.node.key === focused.value && !item.disabled,
            )
              ? focused.value
              : visible.value.find((item) => !item.disabled)?.node.key;
            return h(
              'li',
              {
                key: node.key,
                role: 'treeitem',
                class: 'au-tree__item',
                tabindex: node.key === tabKey ? 0 : -1,
                'aria-label': node.label,
                'aria-level': item.level,
                'aria-expanded': node.children?.length ? opened : undefined,
                'aria-selected': props.modelValue === node.key,
                'aria-checked': props.checkable
                  ? state.mixed
                    ? 'mixed'
                    : state.checked
                  : undefined,
                'aria-disabled': item.disabled,
                onFocus: (event: FocusEvent) => {
                  if (event.target === event.currentTarget) focused.value = node.key;
                },
                onKeydown: (event: KeyboardEvent) => keyboard(event, item),
              },
              [
                h(
                  'div',
                  {
                    class: [
                      'au-tree__row',
                      { 'au-tree__row--selected': props.modelValue === node.key },
                    ],
                    style: { paddingLeft: `${(item.level - 1) * 22 + 8}px` },
                  },
                  [
                    h(
                      'button',
                      {
                        type: 'button',
                        tabindex: -1,
                        class: 'au-tree__toggle',
                        disabled: item.disabled || !node.children?.length,
                        'aria-label': `${opened ? '收起' : '展开'}${node.label}`,
                        style: { visibility: node.children?.length ? undefined : 'hidden' },
                        onClick: () => toggle(item),
                      },
                      chevron(opened ? 'down' : 'right', 14),
                    ),
                    props.checkable
                      ? h(Checkbox, {
                          modelValue: state.checked,
                          indeterminate: state.mixed,
                          disabled:
                            item.disabled ||
                            (!props.checkStrictly && !checkableLeaves(node).length),
                          tabindex: -1,
                          'aria-label': `勾选${node.label}`,
                          'onUpdate:modelValue': (value: boolean) => check(item, value),
                        })
                      : null,
                    h(
                      'span',
                      {
                        class: 'au-tree__label',
                        onClick: () => {
                          select(item);
                          void focus(node.key);
                        },
                      },
                      slots.node?.({ node, selected: props.modelValue === node.key }) ?? node.label,
                    ),
                  ],
                ),
                node.children?.length && opened
                  ? h('ul', { role: 'group', class: 'au-tree__children' }, render(node.children))
                  : null,
              ],
            );
          });
      return () =>
        h('div', { class: 'au-tree' }, [
          props.filterable
            ? h('input', {
                type: 'search',
                value: query.value,
                class: 'au-tree__search',
                'aria-label': `搜索${props.label}`,
                placeholder: '搜索节点',
                onInput: (event: Event) => {
                  query.value = (event.target as HTMLInputElement).value;
                },
              })
            : null,
          h(
            'ul',
            { ref: root, role: 'tree', 'aria-label': props.label, class: 'au-tree__list' },
            render(props.data),
          ),
          !visible.value.length
            ? h('p', { class: 'au-tree__empty', role: 'status' }, props.emptyText)
            : null,
        ]);
    },
  }),
  'AuTree',
);
