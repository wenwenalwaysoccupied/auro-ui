import {
  computed,
  defineComponent,
  h,
  mergeProps,
  nextTick,
  onBeforeUnmount,
  onMounted,
  onUpdated,
  ref,
  useId,
  watch,
  type PropType,
} from 'vue';
import { installable } from './shared.js';

export interface TextareaAutosize {
  minRows?: number;
  maxRows?: number;
}
export interface TextareaInstance {
  focus(options?: FocusOptions): void;
  blur(): void;
  select(): void;
  resize(): void;
}
const positiveInteger = (value: number | undefined, fallback: number) =>
  value !== undefined && Number.isFinite(value) ? Math.max(1, Math.floor(value)) : fallback;

export const Textarea = installable(
  defineComponent({
    name: 'AuTextarea',
    inheritAttrs: false,
    props: {
      modelValue: { type: String, default: '' },
      label: { type: String, default: undefined },
      placeholder: { type: String, default: undefined },
      rows: { type: Number, default: 3 },
      autosize: { type: [Boolean, Object] as PropType<boolean | TextareaAutosize>, default: false },
      maxlength: { type: Number, default: undefined },
      showCount: Boolean,
      disabled: Boolean,
      readonly: Boolean,
      error: { type: String, default: undefined },
    },
    emits: {
      'update:modelValue': (_value: string) => true,
      input: (_value: string, _event: Event) => true,
      change: (_value: string) => true,
      focus: (_event: FocusEvent) => true,
      blur: (_event: FocusEvent) => true,
    },
    setup(props, { attrs, emit, expose }) {
      const id = useId();
      const input = ref<HTMLTextAreaElement>();
      const value = ref(props.modelValue);
      const rows = computed(() => positiveInteger(props.rows, 3));
      const limit = computed(() =>
        props.maxlength !== undefined && Number.isFinite(props.maxlength) && props.maxlength >= 0
          ? Math.floor(props.maxlength)
          : undefined,
      );
      let composing = false;
      let compositionValue: string | undefined;
      let observer: ResizeObserver | undefined;
      let previousWidth = -1;
      let originalStyle: { height: string; overflowY: string } | undefined;
      const editable = () => !props.disabled && !props.readonly;
      const resize = () => {
        const element = input.value;
        if (!element) return;
        if (!props.autosize) {
          if (originalStyle) {
            element.style.height = originalStyle.height;
            element.style.overflowY = originalStyle.overflowY;
            originalStyle = undefined;
          }
          return;
        }
        if (!element.getClientRects().length) return;
        originalStyle ??= { height: element.style.height, overflowY: element.style.overflowY };
        const style = getComputedStyle(element);
        const lineHeight = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.5;
        const padding = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
        const border = parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth);
        const options = typeof props.autosize === 'object' ? props.autosize : {};
        const minRows = positiveInteger(options.minRows, rows.value);
        const maxRows = Math.max(minRows, positiveInteger(options.maxRows, Infinity));
        const minimum = lineHeight * minRows + padding + border;
        const maximum = lineHeight * maxRows + padding + border;
        element.style.overflowY = 'hidden';
        element.style.height = '0px';
        const content = element.scrollHeight + border;
        element.style.height = `${Math.ceil(Math.min(maximum, Math.max(minimum, content)))}px`;
        element.style.overflowY = content > maximum ? 'auto' : 'hidden';
      };
      const publish = (event: Event) => {
        if (!editable()) return;
        value.value = (event.target as HTMLTextAreaElement).value;
        emit('update:modelValue', value.value);
        emit('input', value.value, event);
        void nextTick(resize);
      };
      watch(
        () => props.modelValue,
        (next) => {
          value.value = next;
        },
      );
      onMounted(() => {
        resize();
        if (typeof ResizeObserver !== 'undefined') {
          observer = new ResizeObserver((entries) => {
            const width = entries[0]?.contentRect.width;
            if (width === undefined || width === previousWidth) return;
            previousWidth = width;
            resize();
          });
          if (input.value) observer.observe(input.value);
        }
        window.addEventListener('resize', resize);
      });
      onUpdated(resize);
      onBeforeUnmount(() => {
        observer?.disconnect();
        window.removeEventListener('resize', resize);
      });
      expose({
        focus: (options?: FocusOptions) => input.value?.focus(options),
        blur: () => input.value?.blur(),
        select: () => input.value?.select(),
        resize,
      } satisfies TextareaInstance);
      return () => {
        const describedBy =
          [
            attrs['aria-describedby'],
            props.error ? `${id}-error` : undefined,
            props.showCount ? `${id}-count` : undefined,
          ]
            .filter(Boolean)
            .join(' ') || undefined;
        return h(
          'div',
          {
            class: [
              'au-textarea',
              {
                'au-textarea--disabled': props.disabled,
                'au-textarea--error': !!props.error,
                'au-textarea--autosize': !!props.autosize,
              },
            ],
          },
          [
            props.label
              ? h('label', { class: 'au-textarea__label', for: attrs.id ?? id }, props.label)
              : null,
            h(
              'textarea',
              mergeProps(attrs, {
                ref: input,
                id: attrs.id ?? id,
                class: 'au-textarea__input',
                value: value.value,
                rows: rows.value,
                maxlength: limit.value,
                placeholder: props.placeholder,
                disabled: props.disabled,
                readonly: props.readonly,
                'aria-invalid': props.error ? 'true' : attrs['aria-invalid'],
                'aria-describedby': describedBy,
                onCompositionstart: () => {
                  composing = true;
                  compositionValue = undefined;
                },
                onCompositionend: (event: CompositionEvent) => {
                  if (!composing) return;
                  composing = false;
                  compositionValue = (event.target as HTMLTextAreaElement).value;
                  publish(event);
                },
                onInput: (event: InputEvent) => {
                  if (!editable()) return;
                  if (composing || event.isComposing) {
                    resize();
                    return;
                  }
                  const next = (event.target as HTMLTextAreaElement).value;
                  if (compositionValue === next) {
                    compositionValue = undefined;
                    return;
                  }
                  compositionValue = undefined;
                  publish(event);
                },
                onChange: (event: Event) => {
                  if (editable() && !composing)
                    emit('change', (event.target as HTMLTextAreaElement).value);
                },
                onFocus: (event: FocusEvent) => emit('focus', event),
                onBlur: (event: FocusEvent) => emit('blur', event),
              }),
            ),
            props.error || props.showCount
              ? h('div', { class: 'au-textarea__footer' }, [
                  props.error
                    ? h(
                        'span',
                        { id: `${id}-error`, class: 'au-textarea__error', role: 'alert' },
                        props.error,
                      )
                    : null,
                  props.showCount
                    ? h(
                        'span',
                        { id: `${id}-count`, class: 'au-textarea__count' },
                        limit.value === undefined
                          ? `${value.value.length}`
                          : `${value.value.length} / ${limit.value}`,
                      )
                    : null,
                ])
              : null,
          ],
        );
      };
    },
  }),
  'AuTextarea',
);
