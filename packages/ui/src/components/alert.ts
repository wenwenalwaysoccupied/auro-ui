import { defineComponent, h, type PropType } from 'vue';
import { installable } from './shared.js';
export type AlertType = 'info' | 'success' | 'warning' | 'error';
export const Alert = installable(
  defineComponent({
    name: 'AuAlert',
    props: {
      type: { type: String as PropType<AlertType>, default: 'info' },
      title: { type: String, default: '' },
      description: { type: String, default: '' },
      showIcon: { type: Boolean, default: true },
      closable: Boolean,
    },
    emits: { close: () => true },
    setup(props, { emit, slots }) {
      return () =>
        h(
          'section',
          {
            class: ['au-alert', `au-alert--${props.type}`],
            role: props.type === 'error' || props.type === 'warning' ? 'alert' : 'status',
          },
          [
            props.showIcon
              ? h(
                  'svg',
                  {
                    class: 'au-alert__icon',
                    width: 20,
                    height: 20,
                    viewBox: '0 0 24 24',
                    fill: 'none',
                    stroke: 'currentColor',
                    'stroke-width': 1.8,
                    'stroke-linecap': 'round',
                    'stroke-linejoin': 'round',
                    'aria-hidden': 'true',
                  },
                  [
                    h('circle', { cx: 12, cy: 12, r: 9 }),
                    h('path', {
                      d:
                        props.type === 'success'
                          ? 'm8 12 3 3 5-6'
                          : props.type === 'info'
                            ? 'M12 11v6M12 7v.1'
                            : 'M12 7v6M12 17v.1',
                    }),
                  ],
                )
              : null,
            h('div', { class: 'au-alert__content' }, [
              props.title || slots.title
                ? h('div', { class: 'au-alert__title' }, slots.title?.() ?? props.title)
                : null,
              slots.default || props.description
                ? h(
                    'div',
                    { class: 'au-alert__description' },
                    slots.default?.() ?? props.description,
                  )
                : null,
            ]),
            slots.action ? h('div', { class: 'au-alert__action' }, slots.action()) : null,
            props.closable
              ? h(
                  'button',
                  {
                    type: 'button',
                    class: 'au-alert__close',
                    'aria-label': '关闭提示',
                    onClick: () => emit('close'),
                  },
                  '×',
                )
              : null,
          ],
        );
    },
  }),
  'AuAlert',
);
