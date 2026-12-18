import { computed, defineComponent, h, onBeforeUnmount, ref, watch, type PropType } from 'vue';
import { installable } from './shared.js';
export type ButtonType = 'primary' | 'ghost' | 'dashed' | 'link' | 'text' | 'default';
export type ButtonSize = 'small' | 'middle' | 'large';
export type ButtonShape = 'default' | 'circle' | 'round';
export type ButtonLoading = boolean | { delay: number };
export const Button = installable(
  defineComponent({
    name: 'AuButton',
    props: {
      type: { type: String as PropType<ButtonType>, default: 'default' },
      size: { type: String as PropType<ButtonSize>, default: 'middle' },
      shape: { type: String as PropType<ButtonShape>, default: 'default' },
      block: Boolean,
      danger: Boolean,
      ghost: Boolean,
      disabled: Boolean,
      loading: { type: [Boolean, Object] as PropType<ButtonLoading>, default: false },
      href: { type: String, default: undefined },
      target: { type: String, default: undefined },
      htmlType: { type: String as PropType<'button' | 'submit' | 'reset'>, default: 'button' },
    },
    emits: { click: (_event: MouseEvent) => true },
    setup(props, { slots, emit }) {
      const loading = ref(false);
      const delay = computed(() => {
        const value = typeof props.loading === 'object' ? props.loading.delay : 0;
        return Number.isFinite(value) ? Math.max(0, value) : 0;
      });
      let timer: ReturnType<typeof setTimeout> | undefined;
      watch(
        [() => !!props.loading, delay],
        ([active, milliseconds]) => {
          clearTimeout(timer);
          loading.value = active && milliseconds === 0;
          if (active && milliseconds > 0)
            timer = setTimeout(() => {
              loading.value = true;
            }, milliseconds);
        },
        { immediate: true },
      );
      onBeforeUnmount(() => clearTimeout(timer));
      return () => {
        const blocked = props.disabled || loading.value;
        const link = props.href !== undefined;
        return h(
          link ? 'a' : 'button',
          {
            class: [
              'au-button',
              `au-button--${props.type}`,
              `au-button--${props.size}`,
              `au-button--${props.shape}`,
              {
                'au-button--block': props.block,
                'au-button--danger': props.danger,
                'au-button--ghost': props.ghost || props.type === 'ghost',
                'au-button--disabled': blocked,
              },
            ],
            type: link ? undefined : props.htmlType,
            href: link && !blocked ? props.href : undefined,
            target: link ? props.target : undefined,
            rel: link && props.target === '_blank' ? 'noopener noreferrer' : undefined,
            role: link && blocked ? 'link' : undefined,
            tabindex: link && blocked ? -1 : undefined,
            disabled: link ? undefined : blocked,
            'aria-disabled': link && blocked ? 'true' : undefined,
            'aria-busy': loading.value || undefined,
            onClick: (event: MouseEvent) => {
              if (blocked) {
                event.preventDefault();
                return;
              }
              emit('click', event);
            },
          },
          [
            loading.value
              ? h('span', { class: 'au-spinner', 'aria-hidden': 'true' })
              : slots.icon?.(),
            slots.default?.(),
          ],
        );
      };
    },
  }),
  'AuButton',
);
