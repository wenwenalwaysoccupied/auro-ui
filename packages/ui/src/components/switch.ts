import { defineComponent, h } from 'vue';
import { installable } from './shared.js';
export const Switch = installable(
  defineComponent({
    name: 'AuSwitch',
    props: {
      modelValue: Boolean,
      disabled: Boolean,
      loading: Boolean,
      label: { type: String, default: '开关' },
      checkedText: { type: String, default: '' },
      uncheckedText: { type: String, default: '' },
    },
    emits: { 'update:modelValue': (_value: boolean) => true, change: (_value: boolean) => true },
    setup(props, { emit }) {
      return () =>
        h(
          'button',
          {
            type: 'button',
            role: 'switch',
            class: ['au-switch', { 'au-switch--checked': props.modelValue }],
            disabled: props.disabled || props.loading,
            'aria-label': props.label,
            'aria-checked': props.modelValue,
            'aria-busy': props.loading || undefined,
            onClick: () => {
              if (!props.disabled && !props.loading) {
                emit('update:modelValue', !props.modelValue);
                emit('change', !props.modelValue);
              }
            },
          },
          [
            h(
              'span',
              { class: 'au-switch__text', 'aria-hidden': 'true' },
              props.modelValue ? props.checkedText : props.uncheckedText,
            ),
            h(
              'span',
              { class: 'au-switch__thumb', 'aria-hidden': 'true' },
              props.loading ? [h('span', { class: 'au-spinner' })] : [],
            ),
          ],
        );
    },
  }),
  'AuSwitch',
);
