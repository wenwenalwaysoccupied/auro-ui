import { computed, defineComponent, h, ref, watch, type PropType } from 'vue';
import { installable, type ChoiceValue } from './shared.js';
import { Checkbox } from './checkbox.js';
import { Button } from './button.js';
import { chevron } from '../internal/chevron.js';
export interface TransferItem {
  key: ChoiceValue;
  label: string;
  disabled?: boolean;
}
export const Transfer = installable(
  defineComponent({
    name: 'AuTransfer',
    props: {
      modelValue: { type: Array as PropType<ChoiceValue[]>, default: () => [] },
      data: { type: Array as PropType<TransferItem[]>, default: () => [] },
      titles: {
        type: Array as unknown as PropType<[string, string]>,
        default: () => ['待选项', '已选项'],
      },
      filterable: Boolean,
      disabled: Boolean,
      emptyText: { type: String, default: '暂无数据' },
    },
    emits: {
      'update:modelValue': (_keys: ChoiceValue[]) => true,
      change: (_keys: ChoiceValue[], _direction: 'left' | 'right', _moved: ChoiceValue[]) => true,
    },
    setup(props, { emit, slots }) {
      const marked = ref<ChoiceValue[]>([]);
      const queries = ref(['', '']);
      const sides = computed(() => [
        props.data.filter((item) => !props.modelValue.includes(item.key)),
        props.data.filter((item) => props.modelValue.includes(item.key)),
      ]);
      const visible = computed(() =>
        sides.value.map((items, index) =>
          items.filter((item) =>
            item.label.toLocaleLowerCase().includes(queries.value[index].toLocaleLowerCase()),
          ),
        ),
      );
      const movable = (side: number) =>
        sides.value[side]
          .filter((item) => !item.disabled && marked.value.includes(item.key))
          .map((item) => item.key);
      const move = (side: number) => {
        if (props.disabled) return;
        const moved = movable(side);
        if (!moved.length) return;
        const keys =
          side === 0
            ? [...new Set([...props.modelValue, ...moved])]
            : props.modelValue.filter((key) => !moved.includes(key));
        marked.value = marked.value.filter((key) => !moved.includes(key));
        emit('update:modelValue', keys);
        emit('change', keys, side === 0 ? 'right' : 'left', moved);
      };
      watch(
        () => [props.data, props.modelValue],
        () => {
          marked.value = marked.value.filter((key) =>
            props.data.some((item) => item.key === key && !item.disabled),
          );
        },
        { deep: true },
      );
      const renderPanel = (side: number) => {
        const title = props.titles[side] ?? (side === 0 ? '待选项' : '已选项');
        const available = visible.value[side].filter((item) => !item.disabled);
        const selected = available.filter((item) => marked.value.includes(item.key));
        return h('section', { class: 'au-transfer__panel', 'aria-label': title }, [
          h('header', { class: 'au-transfer__header' }, [
            h(
              Checkbox,
              {
                modelValue: available.length > 0 && selected.length === available.length,
                indeterminate: selected.length > 0 && selected.length < available.length,
                disabled: props.disabled || !available.length,
                'onUpdate:modelValue': (checked: boolean) => {
                  marked.value = checked
                    ? [...new Set([...marked.value, ...available.map((item) => item.key)])]
                    : marked.value.filter((key) => !available.some((item) => item.key === key));
                },
              },
              () => `全选${title}`,
            ),
            h(
              'span',
              { class: 'au-transfer__count' },
              `${selected.length} / ${sides.value[side].length}`,
            ),
          ]),
          props.filterable
            ? h('input', {
                type: 'search',
                class: 'au-transfer__search',
                value: queries.value[side],
                disabled: props.disabled,
                'aria-label': `搜索${title}`,
                placeholder: '搜索',
                onInput: (event: Event) => {
                  queries.value[side] = (event.target as HTMLInputElement).value;
                },
              })
            : null,
          h(
            'div',
            { class: 'au-transfer__list', role: 'group', 'aria-label': `${title}列表` },
            visible.value[side].length
              ? visible.value[side].map((item) =>
                  h(
                    Checkbox,
                    {
                      key: item.key,
                      modelValue: marked.value.includes(item.key),
                      disabled: props.disabled || item.disabled,
                      'onUpdate:modelValue': (checked: boolean) => {
                        marked.value = checked
                          ? [...new Set([...marked.value, item.key])]
                          : marked.value.filter((key) => key !== item.key);
                      },
                    },
                    () => slots.item?.({ item }) ?? item.label,
                  ),
                )
              : h('p', { class: 'au-transfer__empty', role: 'status' }, props.emptyText),
          ),
        ]);
      };
      return () =>
        h('div', { class: 'au-transfer' }, [
          renderPanel(0),
          h('div', { class: 'au-transfer__actions' }, [
            h(
              Button,
              {
                size: 'small',
                disabled: props.disabled || !movable(0).length,
                'aria-label': '移入已选项',
                onClick: () => move(0),
              },
              () => chevron('right', 16),
            ),
            h(
              Button,
              {
                size: 'small',
                disabled: props.disabled || !movable(1).length,
                'aria-label': '移回待选项',
                onClick: () => move(1),
              },
              () => chevron('left', 16),
            ),
          ]),
          renderPanel(1),
        ]);
    },
  }),
  'AuTransfer',
);
