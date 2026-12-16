import { defineComponent, h, type PropType } from 'vue';
import { installable } from './shared.js';
export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export const Button = installable(
  defineComponent({
    name: 'AuButton',
    props: {
      variant: { type: String as PropType<ButtonVariant>, default: 'secondary' },
      size: { type: String as PropType<'small' | 'medium' | 'large'>, default: 'medium' },
      disabled: Boolean,
      loading: Boolean,
      type: { type: String as PropType<'button' | 'submit' | 'reset'>, default: 'button' },
    },
    emits: { click: (_event: MouseEvent) => true },
    setup(props, { slots, emit }) {
      return () =>
        h(
          'button',
          {
            type: props.type,
            class: ['au-button', `au-button--${props.variant}`, `au-button--${props.size}`],
            disabled: props.disabled || props.loading,
            'aria-busy': props.loading || undefined,
            onClick: (event: MouseEvent) => {
              if (!props.disabled && !props.loading) emit('click', event);
            },
          },
          [
            props.loading
              ? h('span', { class: 'au-spinner', 'aria-hidden': 'true' })
              : slots.icon?.(),
            slots.default?.(),
          ],
        );
    },
  }),
  'AuButton',
);
