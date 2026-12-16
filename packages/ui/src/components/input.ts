import { defineComponent, h, mergeProps, ref, useId } from 'vue';
import { installable } from './shared.js';

export interface InputInstance {
  focus: (options?: FocusOptions) => void;
  blur: () => void;
  select: () => void;
}

export const Input = installable(
  defineComponent({
    name: 'AuInput',
    inheritAttrs: false,
    props: {
      modelValue: { type: String, default: '' },
      label: { type: String, default: undefined },
      placeholder: { type: String, default: undefined },
      disabled: Boolean,
      readonly: Boolean,
      error: { type: String, default: undefined },
      type: { type: String, default: 'text' },
      clearable: Boolean,
    },
    emits: {
      'update:modelValue': (_value: string) => true,
      input: (_value: string, _event: Event) => true,
      change: (_value: string) => true,
      focus: (_event: FocusEvent) => true,
      blur: (_event: FocusEvent) => true,
      clear: () => true,
    },
    setup(props, { attrs, emit, slots, expose }) {
      const id = useId();
      const input = ref<HTMLInputElement>();
      let composing = false;
      let compositionValue: string | undefined;
      const editable = () => !props.disabled && !props.readonly;
      const publish = (event: Event) => {
        if (!editable()) return;
        const value = (event.target as HTMLInputElement).value;
        emit('update:modelValue', value);
        emit('input', value, event);
      };
      const focus = (options?: FocusOptions) => input.value?.focus(options);
      expose({ focus, blur: () => input.value?.blur(), select: () => input.value?.select() });
      const clear = () => {
        if (!editable()) return;
        emit('update:modelValue', '');
        emit('change', '');
        emit('clear');
        focus();
      };
      return () => {
        const describedBy =
          [attrs['aria-describedby'], props.error ? `${id}-error` : undefined]
            .filter(Boolean)
            .join(' ') || undefined;
        return h(
          'div',
          {
            class: [
              'au-field',
              {
                'au-field--error': props.error,
                'au-field--disabled': props.disabled,
                'au-field--readonly': props.readonly,
              },
            ],
          },
          [
            props.label
              ? h('label', { class: 'au-field__label', for: attrs.id ?? id }, props.label)
              : null,
            h('div', { class: 'au-input-wrap' }, [
              slots.prefix?.(),
              h(
                'input',
                mergeProps(attrs, {
                  ref: input,
                  id: attrs.id ?? id,
                  class: 'au-input',
                  value: props.modelValue,
                  placeholder: props.placeholder,
                  disabled: props.disabled,
                  readonly: props.readonly,
                  type: props.type,
                  'aria-invalid': props.error ? 'true' : attrs['aria-invalid'],
                  'aria-describedby': describedBy,
                  onCompositionstart: () => {
                    composing = true;
                    compositionValue = undefined;
                  },
                  onCompositionend: (event: CompositionEvent) => {
                    if (!composing) return;
                    composing = false;
                    compositionValue = (event.target as HTMLInputElement).value;
                    publish(event);
                  },
                  onInput: (event: InputEvent) => {
                    if (composing || event.isComposing) return;
                    const value = (event.target as HTMLInputElement).value;
                    if (compositionValue === value) {
                      compositionValue = undefined;
                      return;
                    }
                    compositionValue = undefined;
                    publish(event);
                  },
                  onChange: (event: Event) => {
                    if (editable()) emit('change', (event.target as HTMLInputElement).value);
                  },
                  onFocus: (event: FocusEvent) => emit('focus', event),
                  onBlur: (event: FocusEvent) => emit('blur', event),
                }),
              ),
              props.clearable && props.modelValue && editable()
                ? h(
                    'button',
                    {
                      type: 'button',
                      class: 'au-input-clear',
                      'aria-label': '清空',
                      onMousedown: (event: MouseEvent) => event.preventDefault(),
                      onClick: clear,
                    },
                    '×',
                  )
                : null,
              slots.suffix?.(),
            ]),
            props.error
              ? h(
                  'span',
                  { id: `${id}-error`, class: 'au-field__error', role: 'alert' },
                  props.error,
                )
              : null,
          ],
        );
      };
    },
  }),
  'AuInput',
);
