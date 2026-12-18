import {
  defineComponent,
  h,
  nextTick,
  onBeforeUnmount,
  ref,
  useId,
  watch,
  type PropType,
} from 'vue';
import { Icon } from './icon.js';
import { installable } from './shared.js';

export type InlineEditValidator = (value: string) => true | string;
export type InlineEditSave = (
  value: string,
  context: { signal: AbortSignal },
) => void | Promise<void>;
export interface InlineEditInstance {
  edit(): Promise<void>;
  save(): Promise<void>;
  cancel(): void;
}

export const InlineEdit = installable(
  defineComponent({
    name: 'AuInlineEdit',
    props: {
      modelValue: { type: String, default: '' },
      label: { type: String, default: '内容' },
      placeholder: { type: String, default: '点击填写' },
      disabled: Boolean,
      readonly: Boolean,
      trim: { type: Boolean, default: true },
      validator: { type: Function as PropType<InlineEditValidator>, default: undefined },
      save: { type: Function as PropType<InlineEditSave>, default: undefined },
    },
    emits: {
      'update:modelValue': (_value: string) => true,
      change: (_value: string, _previous: string) => true,
      edit: () => true,
      cancel: () => true,
      error: (_error: unknown) => true,
    },
    setup(props, { emit, expose }) {
      const id = useId();
      const editing = ref(false);
      const pending = ref(false);
      const draft = ref('');
      const error = ref('');
      const input = ref<HTMLInputElement>();
      const trigger = ref<HTMLButtonElement>();
      let composing = false;
      let revision = 0;
      let controller: AbortController | undefined;
      const editable = () => !props.disabled && !props.readonly;
      const reset = () => {
        revision++;
        controller?.abort();
        controller = undefined;
        pending.value = false;
        editing.value = false;
        error.value = '';
        composing = false;
      };
      const restoreFocus = () => void nextTick(() => trigger.value?.focus());
      const edit = async () => {
        if (!editable() || editing.value) return;
        draft.value = props.modelValue;
        error.value = '';
        editing.value = true;
        emit('edit');
        await nextTick();
        input.value?.focus();
        input.value?.select();
      };
      const cancel = () => {
        if (!editing.value || pending.value) return;
        reset();
        emit('cancel');
        restoreFocus();
      };
      const save = async () => {
        if (!editable() || !editing.value || pending.value || composing) return;
        const value = props.trim ? draft.value.trim() : draft.value;
        const previous = props.modelValue;
        if (value === previous) {
          reset();
          restoreFocus();
          return;
        }
        const current = ++revision;
        controller = new AbortController();
        const signal = controller.signal;
        pending.value = true;
        error.value = '';
        try {
          const result = props.validator?.(value);
          if (typeof result === 'string') {
            error.value = result || '请检查输入内容';
            return;
          }
          await props.save?.(value, { signal });
          if (current !== revision || signal.aborted) return;
          editing.value = false;
          emit('update:modelValue', value);
          emit('change', value, previous);
          restoreFocus();
        } catch (reason) {
          if (current !== revision || signal.aborted) return;
          error.value =
            reason instanceof Error && reason.message ? reason.message : '保存失败，请重试';
          emit('error', reason);
        } finally {
          if (current === revision) {
            pending.value = false;
            controller = undefined;
            if (editing.value) void nextTick(() => input.value?.focus());
          }
        }
      };
      watch(() => [props.modelValue, props.disabled, props.readonly], reset, { flush: 'sync' });
      onBeforeUnmount(reset);
      expose({ edit, save, cancel } satisfies InlineEditInstance);
      return () =>
        h('div', { class: ['au-inline-edit', { 'au-inline-edit--disabled': props.disabled }] }, [
          editing.value
            ? h('div', { class: 'au-inline-edit__editor', 'aria-busy': pending.value }, [
                h('input', {
                  ref: input,
                  id,
                  class: 'au-inline-edit__input',
                  value: draft.value,
                  'aria-label': props.label,
                  'aria-invalid': !!error.value,
                  'aria-describedby': error.value ? `${id}-error` : undefined,
                  readonly: pending.value,
                  onInput: (event: Event) => {
                    if (pending.value) return;
                    draft.value = (event.target as HTMLInputElement).value;
                    error.value = '';
                  },
                  onCompositionstart: () => {
                    composing = true;
                  },
                  onCompositionend: () => {
                    composing = false;
                  },
                  onKeydown: (event: KeyboardEvent) => {
                    if (event.isComposing || composing) return;
                    if (event.key === 'Enter') {
                      event.preventDefault();
                      void save();
                    }
                    if (event.key === 'Escape') {
                      event.preventDefault();
                      cancel();
                    }
                  },
                }),
                h('div', { class: 'au-inline-edit__actions' }, [
                  h(
                    'button',
                    {
                      type: 'button',
                      class: 'au-inline-edit__action au-inline-edit__save',
                      disabled: pending.value,
                      'aria-label': `保存${props.label}`,
                      onClick: () => void save(),
                    },
                    [h(Icon, { name: 'check', size: 14 }), '保存'],
                  ),
                  h(
                    'button',
                    {
                      type: 'button',
                      disabled: pending.value,
                      class: 'au-inline-edit__action',
                      'aria-label': `取消修改${props.label}`,
                      onClick: cancel,
                    },
                    '取消',
                  ),
                ]),
              ])
            : props.readonly
              ? h('span', { class: 'au-inline-edit__text' }, props.modelValue || props.placeholder)
              : h(
                  'button',
                  {
                    ref: trigger,
                    type: 'button',
                    class: 'au-inline-edit__trigger',
                    disabled: props.disabled,
                    'aria-label': `修改${props.label}：${props.modelValue || '未填写'}`,
                    onClick: () => void edit(),
                  },
                  [
                    h(
                      'span',
                      { class: { 'au-inline-edit__placeholder': !props.modelValue } },
                      props.modelValue || props.placeholder,
                    ),
                    h(Icon, { name: 'edit', size: 14 }),
                  ],
                ),
          error.value
            ? h(
                'span',
                { id: `${id}-error`, class: 'au-inline-edit__error', role: 'alert' },
                error.value,
              )
            : null,
          pending.value
            ? h('span', { class: 'au-inline-edit__status', role: 'status' }, '正在保存…')
            : null,
        ]);
    },
  }),
  'AuInlineEdit',
);
