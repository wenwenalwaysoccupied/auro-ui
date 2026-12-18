import { computed, defineComponent, h, ref, useId, type PropType } from 'vue';
import { Icon } from './icon.js';
import { installable, type ChoiceValue } from './shared.js';

export interface SegmentedOption {
  value: ChoiceValue;
  label: string;
  disabled?: boolean;
  icon?: string;
}
export type SegmentedSize = 'small' | 'middle' | 'large';

export const Segmented = installable(
  defineComponent({
    name: 'AuSegmented',
    props: {
      modelValue: { type: [String, Number] as PropType<ChoiceValue>, default: undefined },
      options: { type: Array as PropType<(ChoiceValue | SegmentedOption)[]>, default: () => [] },
      label: { type: String, default: '分段选择' },
      name: { type: String, default: undefined },
      disabled: Boolean,
      block: Boolean,
      size: { type: String as PropType<SegmentedSize>, default: 'middle' },
    },
    emits: {
      'update:modelValue': (_value: ChoiceValue) => true,
      change: (_value: ChoiceValue) => true,
    },
    setup(props, { emit, slots }) {
      const id = useId();
      const root = ref<HTMLDivElement>();
      const options = computed(() =>
        props.options.map((option) =>
          typeof option === 'object' ? option : { value: option, label: String(option) },
        ),
      );
      const available = computed(() =>
        options.value.flatMap((option, index) =>
          !props.disabled && !option.disabled ? [index] : [],
        ),
      );
      const tabIndex = computed(() => {
        const selected = options.value.findIndex((option) => option.value === props.modelValue);
        return available.value.includes(selected) ? selected : available.value[0];
      });
      const select = (index: number) => {
        const option = options.value[index];
        if (!option || props.disabled || option.disabled || option.value === props.modelValue)
          return;
        emit('update:modelValue', option.value);
        emit('change', option.value);
      };
      const onKeydown = (event: KeyboardEvent, index: number) => {
        if (event.altKey || event.ctrlKey || event.metaKey || !available.value.includes(index))
          return;
        const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'];
        if (!keys.includes(event.key)) return;
        event.preventDefault();
        const entries = available.value;
        let target: number;
        if (event.key === 'Home') target = entries[0];
        else if (event.key === 'End') target = entries[entries.length - 1];
        else {
          const rtl = root.value && getComputedStyle(root.value).direction === 'rtl';
          let next = event.key === 'ArrowRight' || event.key === 'ArrowDown';
          if (rtl && (event.key === 'ArrowRight' || event.key === 'ArrowLeft')) next = !next;
          target =
            entries[(entries.indexOf(index) + (next ? 1 : -1) + entries.length) % entries.length];
        }
        select(target);
        const input = root.value?.querySelectorAll<HTMLInputElement>('input')[target];
        input?.focus({ preventScroll: true });
        input?.closest('label')?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
      };
      return () =>
        h(
          'div',
          {
            ref: root,
            class: [
              'au-segmented',
              `au-segmented--${props.size}`,
              {
                'au-segmented--block': props.block,
                'au-segmented--disabled': props.disabled,
              },
            ],
            role: 'radiogroup',
            'aria-label': props.label,
            'aria-disabled': props.disabled,
          },
          options.value.map((option, index) => {
            const selected = option.value === props.modelValue;
            const disabled = props.disabled || !!option.disabled;
            return h(
              'label',
              {
                key: `${typeof option.value}:${option.value}`,
                class: [
                  'au-segmented__option',
                  {
                    'au-segmented__option--selected': selected,
                    'au-segmented__option--disabled': disabled,
                  },
                ],
              },
              [
                h('input', {
                  class: 'au-segmented__input',
                  type: 'radio',
                  name: props.name ?? id,
                  value: option.value,
                  checked: selected,
                  disabled,
                  tabindex: index === tabIndex.value ? 0 : -1,
                  onChange: () => select(index),
                  onKeydown: (event: KeyboardEvent) => onKeydown(event, index),
                }),
                h(
                  'span',
                  { class: 'au-segmented__content' },
                  slots.option?.({ option, selected }) ?? [
                    option.icon ? h(Icon, { name: option.icon, size: 16 }) : null,
                    h('span', {}, option.label),
                  ],
                ),
              ],
            );
          }),
        );
    },
  }),
  'AuSegmented',
);
