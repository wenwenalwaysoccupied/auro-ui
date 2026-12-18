import { computed, defineComponent, h, nextTick, ref, useId, watch, type PropType } from 'vue';
import { installable } from './shared.js';
import { Icon } from './icon.js';

export type BatchInputType = 'text' | 'email' | 'phone';
export interface BatchInputResult {
  values: string[];
  added: string[];
  duplicates: string[];
  overflow: string[];
}
export interface BatchInputIssue {
  index: number;
  value: string;
  message: string;
}
export interface BatchInputInstance {
  focus: () => void;
  commit: () => void;
  add: (text: string) => void;
  validate: () => BatchInputIssue[];
  hasPending: () => boolean;
}

export const BatchInput = installable(
  defineComponent({
    name: 'AuBatchInput',
    props: {
      modelValue: { type: Array as PropType<string[]>, default: () => [] },
      type: { type: String as PropType<BatchInputType>, default: 'text' },
      label: { type: String, default: '批量输入' },
      placeholder: { type: String, default: '粘贴多项内容，或输入后按 Enter 添加' },
      max: { type: Number, default: 100 },
      disabled: Boolean,
      readonly: Boolean,
      validator: {
        type: Function as PropType<(value: string) => true | string>,
        default: undefined,
      },
    },
    emits: {
      'update:modelValue': (_values: string[]) => true,
      change: (_values: string[]) => true,
      import: (_result: BatchInputResult) => true,
    },
    setup(props, { emit, expose }) {
      const id = useId();
      const draft = ref('');
      const message = ref('');
      const editError = ref('');
      const editing = ref<number | null>(null);
      const editValue = ref('');
      const originalValue = ref('');
      const input = ref<HTMLTextAreaElement>();
      const editor = ref<HTMLInputElement>();
      let composing = false;
      const editable = () => !props.disabled && !props.readonly;
      const normalize = (value: string) =>
        props.type === 'email' ? value.trim().toLowerCase() : value.trim();
      const validate = (value: string): string => {
        if (props.validator) {
          const result = props.validator(value);
          return result === true ? '' : result || '格式不正确';
        }
        if (props.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
          return '邮箱格式不正确';
        if (props.type === 'phone' && !/^1[3-9]\d{9}$/.test(value))
          return '请输入 11 位中国大陆手机号';
        return '';
      };
      const errors = computed(() => props.modelValue.map(validate));
      const invalidCount = computed(() => errors.value.filter(Boolean).length);
      const limit = computed(() =>
        Number.isFinite(props.max) ? Math.max(0, Math.floor(props.max)) : 100,
      );
      const focus = () => {
        if (!props.disabled) input.value?.focus();
      };
      const publish = (values: string[]) => {
        emit('update:modelValue', values);
        emit('change', values);
      };
      const commit = () => {
        if (!editable() || composing) return;
        const candidates = draft.value
          .split(/[\s,，;；、]+/u)
          .map(normalize)
          .filter(Boolean);
        if (!candidates.length) {
          draft.value = '';
          return;
        }
        const values = [...props.modelValue];
        const known = new Set(values.map(normalize));
        const added: string[] = [];
        const duplicates: string[] = [];
        const overflow: string[] = [];
        for (const value of candidates) {
          if (known.has(value)) {
            duplicates.push(value);
            continue;
          }
          if (values.length >= limit.value) {
            overflow.push(value);
            continue;
          }
          known.add(value);
          values.push(value);
          added.push(value);
        }
        draft.value = overflow.join('\n');
        message.value = [
          added.length ? `已添加 ${added.length} 项` : '',
          duplicates.length ? `已合并 ${duplicates.length} 项重复内容` : '',
          overflow.length ? `还有 ${overflow.length} 项超出上限，已留在输入区` : '',
        ]
          .filter(Boolean)
          .join('；');
        if (added.length) publish(values);
        emit('import', { values, added, duplicates, overflow });
      };
      const add = (text: string) => {
        if (!editable() || composing) return;
        draft.value = [draft.value, text].filter(Boolean).join('\n');
        commit();
      };
      const stopEditing = () => {
        editing.value = null;
        editError.value = '';
      };
      const startEditing = async (index: number) => {
        if (!editable()) return;
        editing.value = index;
        originalValue.value = props.modelValue[index];
        editValue.value = originalValue.value;
        editError.value = '';
        await nextTick();
        editor.value?.focus();
        editor.value?.select();
      };
      const saveEditing = () => {
        if (!editable() || editing.value === null) return;
        const index = editing.value;
        const value = normalize(editValue.value);
        if (!value) {
          editError.value = '内容不能为空，删除请使用移除按钮';
          return;
        }
        if (/[\s,，;；、]/u.test(value)) {
          editError.value = '每项只能包含一个值';
          return;
        }
        if (
          props.modelValue.some(
            (item, itemIndex) => itemIndex !== index && normalize(item) === value,
          )
        ) {
          editError.value = '此项已存在';
          return;
        }
        const error = validate(value);
        if (error) {
          editError.value = error;
          return;
        }
        const values = [...props.modelValue];
        values[index] = value;
        stopEditing();
        publish(values);
        message.value = '已修改';
        void nextTick(focus);
      };
      const remove = (index: number) => {
        if (!editable()) return;
        stopEditing();
        publish(props.modelValue.filter((_, itemIndex) => itemIndex !== index));
        message.value = '已移除';
        void nextTick(focus);
      };
      watch(
        () => props.modelValue,
        () => {
          if (editing.value !== null && props.modelValue[editing.value] !== originalValue.value)
            stopEditing();
        },
        { deep: true },
      );
      watch(
        () => [props.disabled, props.readonly],
        () => {
          if (!editable()) stopEditing();
        },
      );
      const issues = (): BatchInputIssue[] =>
        errors.value.flatMap((message, index) =>
          message ? [{ index, value: props.modelValue[index], message }] : [],
        );
      expose({
        focus,
        commit,
        add,
        validate: issues,
        hasPending: () => !!draft.value.trim() || editing.value !== null,
      } satisfies BatchInputInstance);
      const icon = (name: string, size = 14) => h(Icon, { name, size });
      return () =>
        h('div', { class: ['au-batch-input', { 'au-batch-input--disabled': props.disabled }] }, [
          h('label', { class: 'au-batch-input__label', for: id }, props.label),
          h(
            'div',
            {
              class: [
                'au-batch-input__surface',
                { 'au-batch-input__surface--invalid': invalidCount.value > 0 },
              ],
            },
            [
              props.modelValue.length
                ? h(
                    'ul',
                    { class: 'au-batch-input__items', 'aria-label': '已添加内容' },
                    props.modelValue.map((value, index) =>
                      h(
                        'li',
                        {
                          key: index,
                          class: [
                            'au-batch-input__item',
                            { 'au-batch-input__item--invalid': !!errors.value[index] },
                          ],
                        },
                        [
                          editing.value === index
                            ? h('div', { class: 'au-batch-input__editor' }, [
                                h('input', {
                                  ref: editor,
                                  value: editValue.value,
                                  'aria-label': `修改 ${value}`,
                                  'aria-invalid': !!editError.value,
                                  'aria-describedby': editError.value
                                    ? `${id}-edit-error`
                                    : undefined,
                                  onInput: (event: Event) => {
                                    editValue.value = (event.target as HTMLInputElement).value;
                                    editError.value = '';
                                  },
                                  onKeydown: (event: KeyboardEvent) => {
                                    if (event.isComposing) return;
                                    if (event.key === 'Enter') {
                                      event.preventDefault();
                                      saveEditing();
                                    }
                                    if (event.key === 'Escape') {
                                      event.preventDefault();
                                      stopEditing();
                                      void nextTick(focus);
                                    }
                                  },
                                }),
                                h(
                                  'button',
                                  {
                                    type: 'button',
                                    'aria-label': '保存修改',
                                    onClick: saveEditing,
                                  },
                                  icon('check'),
                                ),
                                h(
                                  'button',
                                  {
                                    type: 'button',
                                    'aria-label': '取消修改',
                                    onClick: () => {
                                      stopEditing();
                                      void nextTick(focus);
                                    },
                                  },
                                  icon('close'),
                                ),
                              ])
                            : h(
                                'button',
                                {
                                  type: 'button',
                                  class: 'au-batch-input__value',
                                  disabled: props.disabled || props.readonly,
                                  title: errors.value[index] || '点击修改',
                                  'aria-label': `${errors.value[index] ? `${errors.value[index]}，` : ''}${editable() ? '修改 ' : ''}${value}`,
                                  onClick: () => {
                                    void startEditing(index);
                                  },
                                },
                                [
                                  errors.value[index] ? icon('warning', 13) : null,
                                  h('span', {}, value),
                                ],
                              ),
                          editable() && editing.value !== index
                            ? h(
                                'button',
                                {
                                  type: 'button',
                                  class: 'au-batch-input__remove',
                                  'aria-label': `移除 ${value}`,
                                  onClick: () => remove(index),
                                },
                                icon('close', 12),
                              )
                            : null,
                        ],
                      ),
                    ),
                  )
                : null,
              editError.value
                ? h(
                    'p',
                    { class: 'au-batch-input__error', id: `${id}-edit-error`, role: 'alert' },
                    editError.value,
                  )
                : null,
              h('textarea', {
                ref: input,
                id,
                class: 'au-batch-input__draft',
                value: draft.value,
                rows: 2,
                disabled: props.disabled,
                readonly: props.readonly,
                placeholder: props.placeholder,
                'aria-describedby': `${id}-hint ${id}-status`,
                onInput: (event: Event) => {
                  draft.value = (event.target as HTMLTextAreaElement).value;
                },
                onCompositionstart: () => {
                  composing = true;
                },
                onCompositionend: () => {
                  composing = false;
                },
                onKeydown: (event: KeyboardEvent) => {
                  if (
                    event.key === 'Enter' &&
                    !event.shiftKey &&
                    !event.isComposing &&
                    !composing
                  ) {
                    event.preventDefault();
                    commit();
                  }
                },
                onPaste: (event: ClipboardEvent) => {
                  if (!editable()) return;
                  const text = event.clipboardData?.getData('text/plain');
                  if (!text) return;
                  event.preventDefault();
                  const element = event.target as HTMLTextAreaElement;
                  draft.value =
                    draft.value.slice(0, element.selectionStart) +
                    text +
                    draft.value.slice(element.selectionEnd);
                  commit();
                },
              }),
              h('div', { class: 'au-batch-input__toolbar' }, [
                h('span', { id: `${id}-hint` }, '逗号、分号、空格和换行均可分隔'),
                editable()
                  ? h(
                      'button',
                      {
                        type: 'button',
                        class: 'au-batch-input__add',
                        disabled: !draft.value.trim(),
                        onClick: commit,
                      },
                      '添加',
                    )
                  : null,
              ]),
            ],
          ),
          h('div', { class: 'au-batch-input__footer' }, [
            h('div', { class: 'au-batch-input__summary' }, [
              h('span', {}, `已添加 ${props.modelValue.length} 项`),
              invalidCount.value
                ? h(
                    'button',
                    {
                      type: 'button',
                      disabled: !editable(),
                      class: 'au-batch-input__invalid',
                      onClick: () => {
                        void startEditing(errors.value.findIndex(Boolean));
                      },
                    },
                    `${invalidCount.value} 项需修改`,
                  )
                : null,
              h('span', {}, `上限 ${limit.value} 项`),
            ]),
            editable() && props.modelValue.length
              ? h(
                  'button',
                  {
                    type: 'button',
                    class: 'au-batch-input__clear',
                    onClick: () => {
                      stopEditing();
                      publish([]);
                      message.value = '已清空列表，未添加的内容仍保留在输入区';
                      void nextTick(focus);
                    },
                  },
                  '清空列表',
                )
              : null,
          ]),
          h(
            'div',
            {
              id: `${id}-status`,
              class: 'au-batch-input__status',
              role: 'status',
              'aria-live': 'polite',
            },
            message.value,
          ),
        ]);
    },
  }),
  'AuBatchInput',
);
