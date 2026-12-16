import { defineComponent, h, Teleport, useId } from 'vue';
import { installable } from './shared.js';
import { useDialogLayer } from '../internal/dialog-layer.js';
import { Button } from './button.js';

export const Modal = installable(
  defineComponent({
    name: 'AuModal',
    inheritAttrs: false,
    props: {
      modelValue: Boolean,
      title: { type: String, default: '提示' },
      closeOnMask: { type: Boolean, default: true },
      closeOnEscape: { type: Boolean, default: true },
      confirmLoading: Boolean,
      confirmText: { type: String, default: '确认' },
      cancelText: { type: String, default: '取消' },
      width: { type: [Number, String], default: 480 },
    },
    emits: {
      'update:modelValue': (_value: boolean) => true,
      close: () => true,
      confirm: () => true,
    },
    setup(props, { emit, slots, attrs }) {
      const titleId = useId();
      const close = () => {
        if (!props.modelValue || !isTop()) return;
        emit('update:modelValue', false);
        emit('close');
      };
      const { element, order, isTop, top } = useDialogLayer(
        () => props.modelValue,
        () => {
          if (props.closeOnEscape) close();
        },
      );
      return () =>
        props.modelValue
          ? h(
              Teleport,
              { to: 'body' },
              h(
                'div',
                {
                  class: 'au-modal-mask',
                  style: { zIndex: `calc(var(--au-z-modal, 3000) + ${order.value})` },
                  onClick: (event: MouseEvent) => {
                    if (props.closeOnMask && event.target === event.currentTarget) close();
                  },
                },
                [
                  h(
                    'section',
                    {
                      ...attrs,
                      ref: element,
                      class: ['au-modal', attrs.class],
                      role: 'dialog',
                      'aria-modal': top.value ? 'true' : undefined,
                      'aria-hidden': top.value ? undefined : 'true',
                      inert: top.value ? undefined : '',
                      'aria-labelledby': attrs['aria-label'] ? undefined : titleId,
                      tabindex: -1,
                      style: [
                        attrs.style,
                        {
                          width: typeof props.width === 'number' ? `${props.width}px` : props.width,
                        },
                      ],
                    },
                    [
                      h('header', { class: 'au-modal__header' }, [
                        h('h2', { id: titleId }, slots.title?.() ?? props.title),
                        h(
                          'button',
                          {
                            class: 'au-modal__close',
                            type: 'button',
                            'aria-label': '关闭弹窗',
                            onClick: close,
                          },
                          '×',
                        ),
                      ]),
                      h('div', { class: 'au-modal__body' }, slots.default?.()),
                      h(
                        'footer',
                        { class: 'au-modal__footer' },
                        slots.footer?.({ close }) ?? [
                          h(Button, { onClick: close }, () => props.cancelText),
                          h(
                            Button,
                            {
                              variant: 'primary',
                              loading: props.confirmLoading,
                              onClick: () => {
                                if (!props.confirmLoading && isTop()) emit('confirm');
                              },
                            },
                            () => props.confirmText,
                          ),
                        ],
                      ),
                    ],
                  ),
                ],
              ),
            )
          : null;
    },
  }),
  'AuModal',
);
