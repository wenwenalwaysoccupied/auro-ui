import { defineComponent, h } from 'vue';
import { installable } from './shared.js';
export const Scrollbar = installable(
  defineComponent({
    name: 'AuScrollbar',
    props: {
      height: { type: [Number, String], default: 280 },
      label: { type: String, default: '可滚动内容' },
    },
    setup(props, { slots }) {
      return () =>
        h(
          'div',
          {
            class: 'au-scrollbar',
            tabindex: 0,
            role: 'region',
            'aria-label': props.label,
            style: {
              maxHeight: typeof props.height === 'number' ? `${props.height}px` : props.height,
            },
          },
          slots.default?.(),
        );
    },
  }),
  'AuScrollbar',
);
