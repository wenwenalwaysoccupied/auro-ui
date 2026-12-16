import { defineComponent, h, type PropType } from 'vue';
import { installable } from './shared.js';
export const Space = installable(
  defineComponent({
    name: 'AuSpace',
    props: {
      direction: { type: String as PropType<'horizontal' | 'vertical'>, default: 'horizontal' },
      gap: { type: [Number, String], default: 12 },
      align: { type: String, default: 'center' },
      wrap: { type: Boolean, default: true },
    },
    setup(props, { slots }) {
      return () =>
        h(
          'div',
          {
            class: 'au-space',
            style: {
              display: 'flex',
              flexDirection: props.direction === 'vertical' ? 'column' : 'row',
              gap: typeof props.gap === 'number' ? `${props.gap}px` : props.gap,
              alignItems: props.align,
              flexWrap: props.wrap ? 'wrap' : 'nowrap',
            },
          },
          slots.default?.(),
        );
    },
  }),
  'AuSpace',
);
