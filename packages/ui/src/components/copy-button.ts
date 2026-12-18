import { defineComponent, h, onBeforeUnmount, ref, watch } from 'vue';
import { Icon } from './icon.js';
import { installable } from './shared.js';

export const CopyButton = installable(
  defineComponent({
    name: 'AuCopyButton',
    props: {
      text: { type: String, default: '' },
      label: { type: String, default: '复制' },
      iconOnly: Boolean,
      disabled: Boolean,
      feedbackDuration: { type: Number, default: 2000 },
    },
    emits: {
      copy: (_text: string) => true,
      error: (_error: unknown) => true,
    },
    setup(props, { emit }) {
      const state = ref<'idle' | 'pending' | 'copied' | 'error'>('idle');
      let timer: ReturnType<typeof setTimeout> | undefined;
      let revision = 0;
      const reset = () => {
        revision++;
        clearTimeout(timer);
        state.value = 'idle';
      };
      const copy = async () => {
        if (props.disabled || !props.text || state.value === 'pending') return;
        clearTimeout(timer);
        const current = ++revision;
        const text = props.text;
        state.value = 'pending';
        try {
          if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText)
            throw new Error('Clipboard unavailable');
          await navigator.clipboard.writeText(text);
          if (current !== revision) return;
          state.value = 'copied';
          const duration = Number.isFinite(props.feedbackDuration)
            ? Math.max(0, props.feedbackDuration)
            : 2000;
          timer = setTimeout(() => {
            state.value = 'idle';
          }, duration);
          emit('copy', text);
        } catch (reason) {
          if (current !== revision) return;
          state.value = 'error';
          emit('error', reason);
        }
      };
      watch(() => [props.text, props.disabled], reset, { flush: 'sync' });
      onBeforeUnmount(reset);
      return () =>
        h('span', { class: 'au-copy-button' }, [
          h(
            'button',
            {
              type: 'button',
              class: [
                'au-copy-button__control',
                { 'au-copy-button__control--copied': state.value === 'copied' },
              ],
              disabled: props.disabled || !props.text || state.value === 'pending',
              'aria-label': state.value === 'copied' ? `${props.label}，已复制` : props.label,
              'aria-busy': state.value === 'pending',
              title: props.iconOnly ? props.label : undefined,
              onClick: () => void copy(),
            },
            [
              h(Icon, { name: state.value === 'copied' ? 'check' : 'copy', size: 15 }),
              !props.iconOnly
                ? h(
                    'span',
                    {},
                    state.value === 'copied'
                      ? '已复制'
                      : state.value === 'pending'
                        ? '复制中…'
                        : props.label,
                  )
                : null,
            ],
          ),
          h(
            'span',
            {
              class: [
                'au-copy-button__feedback',
                { 'au-copy-button__feedback--hidden': state.value !== 'error' },
              ],
              role: 'status',
              'aria-live': 'polite',
            },
            state.value === 'error'
              ? '复制失败，请手动选择内容'
              : state.value === 'copied'
                ? '已复制'
                : '',
          ),
        ]);
    },
  }),
  'AuCopyButton',
);
