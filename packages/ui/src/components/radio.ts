/* eslint-disable vue/one-component-per-file -- The control and its option group share one public subpath. */
import { defineComponent, h, mergeProps, useId, type PropType } from 'vue';
import { installable, type ChoiceOption, type ChoiceValue } from './shared.js';
export const Radio = installable(
  defineComponent({
    name: 'AuRadio',
    inheritAttrs: false,
    props: {
      modelValue: { type: [String, Number] as PropType<ChoiceValue>, default: undefined },
      value: { type: [String, Number] as PropType<ChoiceValue>, required: true },
      name: { type: String, default: undefined },
      disabled: Boolean,
    },
    emits: {
      'update:modelValue': (_value: ChoiceValue) => true,
      change: (_value: ChoiceValue) => true,
    },
    setup(props, { emit, slots, attrs }) {
      return () =>
        h(
          'label',
          {
            class: ['au-radio', { 'au-radio--disabled': props.disabled }, attrs.class],
            style: attrs.style,
          },
          [
            h(
              'input',
              mergeProps(
                { ...attrs, class: undefined, style: undefined },
                {
                  type: 'radio',
                  name: props.name,
                  value: props.value,
                  checked: props.modelValue === props.value,
                  disabled: props.disabled,
                  onChange: () => {
                    if (!props.disabled) {
                      emit('update:modelValue', props.value);
                      emit('change', props.value);
                    }
                  },
                },
              ),
            ),
            h('span', {}, slots.default?.() ?? String(props.value)),
          ],
        );
    },
  }),
  'AuRadio',
);
export const RadioGroup = installable(
  defineComponent({
    name: 'AuRadioGroup',
    props: {
      modelValue: { type: [String, Number] as PropType<ChoiceValue>, default: undefined },
      options: { type: Array as PropType<ChoiceOption[]>, default: () => [] },
      label: { type: String, default: '单选组' },
      name: { type: String, default: undefined },
      disabled: Boolean,
      direction: { type: String as PropType<'horizontal' | 'vertical'>, default: 'horizontal' },
    },
    emits: {
      'update:modelValue': (_value: ChoiceValue) => true,
      change: (_value: ChoiceValue) => true,
    },
    setup(props, { emit, slots }) {
      const id = useId();
      return () =>
        h(
          'div',
          {
            class: ['au-radio-group', `au-radio-group--${props.direction}`],
            role: 'radiogroup',
            'aria-label': props.label,
            'aria-disabled': props.disabled,
          },
          props.options.map((option) =>
            h(
              Radio,
              {
                key: option.value,
                name: props.name ?? id,
                modelValue: props.modelValue,
                value: option.value,
                disabled: props.disabled || option.disabled,
                'onUpdate:modelValue': (value: ChoiceValue) => {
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
  'AuRadioGroup',
);
