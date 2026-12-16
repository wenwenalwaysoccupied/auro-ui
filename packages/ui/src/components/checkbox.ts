/* eslint-disable vue/one-component-per-file -- The control and its option group share one public subpath. */
import { computed, defineComponent, h, mergeProps, type PropType } from 'vue';
import { installable, type ChoiceOption, type ChoiceValue } from './shared.js';
export const Checkbox = installable(
  defineComponent({
    name: 'AuCheckbox',
    inheritAttrs: false,
    props: {
      modelValue: Boolean,
      indeterminate: Boolean,
      disabled: Boolean,
      name: { type: String, default: undefined },
    },
    emits: { 'update:modelValue': (_value: boolean) => true, change: (_value: boolean) => true },
    setup(props, { emit, slots, attrs }) {
      return () =>
        h(
          'label',
          {
            class: ['au-checkbox', { 'au-checkbox--disabled': props.disabled }, attrs.class],
            style: attrs.style,
          },
          [
            h(
              'input',
              mergeProps(
                { ...attrs, class: undefined, style: undefined },
                {
                  type: 'checkbox',
                  checked: props.modelValue,
                  indeterminate: props.indeterminate,
                  disabled: props.disabled,
                  name: props.name,
                  'aria-checked': props.indeterminate ? 'mixed' : props.modelValue,
                  onChange: (event: Event) => {
                    if (!props.disabled) {
                      const value = (event.target as HTMLInputElement).checked;
                      emit('update:modelValue', value);
                      emit('change', value);
                    }
                  },
                },
              ),
            ),
            h('span', {}, slots.default?.()),
          ],
        );
    },
  }),
  'AuCheckbox',
);
export const CheckboxGroup = installable(
  defineComponent({
    name: 'AuCheckboxGroup',
    props: {
      modelValue: { type: Array as PropType<ChoiceValue[]>, default: () => [] },
      options: { type: Array as PropType<ChoiceOption[]>, default: () => [] },
      label: { type: String, default: '多选组' },
      disabled: Boolean,
      max: { type: Number, default: undefined },
      direction: { type: String as PropType<'horizontal' | 'vertical'>, default: 'horizontal' },
    },
    emits: {
      'update:modelValue': (_value: ChoiceValue[]) => true,
      change: (_value: ChoiceValue[]) => true,
    },
    setup(props, { emit, slots }) {
      const full = computed(
        () => props.max !== undefined && props.modelValue.length >= Math.max(0, props.max),
      );
      return () =>
        h(
          'div',
          {
            class: ['au-checkbox-group', `au-checkbox-group--${props.direction}`],
            role: 'group',
            'aria-label': props.label,
            'aria-disabled': props.disabled,
          },
          props.options.map((option) =>
            h(
              Checkbox,
              {
                key: option.value,
                modelValue: props.modelValue.includes(option.value),
                disabled:
                  props.disabled ||
                  option.disabled ||
                  (full.value && !props.modelValue.includes(option.value)),
                'onUpdate:modelValue': (checked: boolean) => {
                  if (props.disabled || option.disabled || (checked && full.value)) return;
                  const value = checked
                    ? [...new Set([...props.modelValue, option.value])]
                    : props.modelValue.filter((value) => value !== option.value);
                  emit('update:modelValue', value);
                  emit('change', value);
                },
              },
              () => slots.option?.({ option }) ?? option.label,
            ),
          ),
        );
    },
  }),
  'AuCheckboxGroup',
);
