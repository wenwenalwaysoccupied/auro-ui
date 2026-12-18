import { defineComponent, h, type PropType } from 'vue';
import { installable } from './shared.js';

export type BadgeType = 'primary' | 'success' | 'warning' | 'danger' | 'info';

export const Badge = installable(
  defineComponent({
    name: 'AuBadge',
    props: {
      value: { type: [String, Number], default: '' },
      max: { type: Number, default: 99 },
      dot: Boolean,
      showZero: Boolean,
      hidden: Boolean,
      type: { type: String as PropType<BadgeType>, default: 'danger' },
      color: { type: String, default: '' },
      offset: { type: Array as unknown as PropType<[number, number]>, default: () => [0, 0] },
      label: { type: String, default: '' },
    },
    setup(props, { slots }) {
      return () => {
        const attached = !!slots.default;
        const numeric = typeof props.value === 'number';
        const empty =
          props.value === '' ||
          (numeric &&
            (!Number.isFinite(props.value) ||
              props.value < 0 ||
              (props.value === 0 && !props.showZero)));
        const visible = !props.hidden && (props.dot || !!slots.content || !empty);
        const max = Number.isFinite(props.max) ? Math.max(0, props.max) : 99;
        const content = numeric && props.value > max ? `${max}+` : String(props.value);
        return h('span', { class: ['au-badge', { 'au-badge--attached': attached }] }, [
          slots.default?.(),
          visible
            ? h(
                'sup',
                {
                  class: [
                    'au-badge__content',
                    `au-badge__content--${props.type}`,
                    { 'au-badge__content--dot': props.dot },
                  ],
                  style: {
                    backgroundColor: props.color || undefined,
                    ...(attached
                      ? { right: `${-props.offset[0]}px`, top: `${props.offset[1]}px` }
                      : {}),
                  },
                  role: 'status',
                  'aria-live': 'polite',
                  'aria-atomic': 'true',
                  'aria-label':
                    props.label ||
                    (props.dot ? '有新消息' : !slots.content ? String(props.value) : undefined),
                  title: props.dot || empty ? undefined : String(props.value),
                },
                props.dot ? undefined : (slots.content?.() ?? content),
              )
            : null,
        ]);
      };
    },
  }),
  'AuBadge',
);
