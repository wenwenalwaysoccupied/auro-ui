import {
  computed,
  defineComponent,
  h,
  nextTick,
  onBeforeUnmount,
  ref,
  Teleport,
  useId,
  watch,
  type PropType,
} from 'vue';
import { Icon } from './icon.js';
import { installable, type ChoiceOption } from './shared.js';
import { useFloatingPanel } from '../internal/floating-panel.js';
import type { SelectValue } from './select.js';

export type CreateOption = (
  label: string,
  context: { signal: AbortSignal },
) => ChoiceOption | Promise<ChoiceOption>;

export const CreatableSelect = installable(
  defineComponent({
    name: 'AuCreatableSelect',
    props: {
      modelValue: { type: [String, Number, Array] as PropType<SelectValue>, default: undefined },
      options: { type: Array as PropType<ChoiceOption[]>, default: () => [] },
      create: { type: Function as PropType<CreateOption>, required: true },
      label: { type: String, default: '请选择' },
      placeholder: { type: String, default: '搜索或创建选项' },
      maxlength: { type: Number, default: 50 },
      multiple: Boolean,
      clearable: Boolean,
      disabled: Boolean,
      error: { type: String, default: undefined },
    },
    emits: {
      'update:modelValue': (_value: SelectValue) => true,
      change: (_value: SelectValue) => true,
      created: (_option: ChoiceOption) => true,
      'create-error': (_error: unknown) => true,
    },
    setup(props, { emit }) {
      const id = useId();
      const { anchor, panel, open, position, show, close } = useFloatingPanel(() => props.disabled);
      const query = ref('');
      const active = ref(-1);
      const pending = ref(false);
      const failure = ref('');
      const created = ref<ChoiceOption[]>([]);
      let composing = false;
      let revision = 0;
      let controller: AbortController | undefined;
      const normalize = (value: string) => value.trim().toLocaleLowerCase();
      const options = computed(() => [
        ...props.options,
        ...created.value.filter(
          (item) => !props.options.some((option) => option.value === item.value),
        ),
      ]);
      const selected = computed(() =>
        props.modelValue === undefined
          ? []
          : Array.isArray(props.modelValue)
            ? props.modelValue
            : [props.modelValue],
      );
      const display = computed(() =>
        selected.value
          .map(
            (value) =>
              options.value.find((option) => option.value === value)?.label ?? String(value),
          )
          .join('、'),
      );
      const filtered = computed(() =>
        options.value.filter((option) => normalize(option.label).includes(normalize(query.value))),
      );
      const limit = computed(() =>
        Number.isFinite(props.maxlength) ? Math.max(1, Math.floor(props.maxlength)) : 50,
      );
      const tooLong = computed(() => query.value.trim().length > limit.value);
      const lengthError = computed(() => (tooLong.value ? `名称最多 ${limit.value} 个字符` : ''));
      const canCreate = computed(
        () =>
          !!query.value.trim() &&
          !tooLong.value &&
          !options.value.some((option) => normalize(option.label) === normalize(query.value)),
      );
      const enabled = computed(() => [
        ...filtered.value.flatMap((option, index) => (option.disabled ? [] : [index])),
        ...(canCreate.value ? [filtered.value.length] : []),
      ]);
      const abort = () => {
        revision++;
        controller?.abort();
        controller = undefined;
        pending.value = false;
        failure.value = '';
      };
      watch(
        () => props.disabled,
        (disabled) => {
          if (disabled) abort();
        },
        { flush: 'sync' },
      );
      watch(() => [props.multiple, props.create], abort, { flush: 'sync' });
      watch(() => props.modelValue, abort, { deep: true, flush: 'sync' });
      onBeforeUnmount(abort);
      watch([query, options], () => {
        active.value = -1;
        failure.value = '';
      });
      watch(open, (value) => {
        if (!value) {
          active.value = -1;
          composing = false;
        }
      });
      const focus = () => anchor.value?.focus({ preventScroll: true });
      const publish = (value: SelectValue) => {
        emit('update:modelValue', value);
        emit('change', value);
      };
      const choose = (option: ChoiceOption) => {
        if (props.disabled || pending.value || option.disabled) return;
        const values = selected.value;
        const value = props.multiple
          ? values.includes(option.value)
            ? values.filter((item) => item !== option.value)
            : [...values, option.value]
          : option.value;
        if (props.multiple || value !== props.modelValue) publish(value);
        query.value = '';
        if (!props.multiple) close();
        focus();
      };
      const expand = async () => {
        if (props.disabled) return;
        await show();
        focus();
      };
      const create = async () => {
        if (props.disabled || pending.value || composing || !canCreate.value) return;
        const label = query.value.trim();
        const current = ++revision;
        controller = new AbortController();
        const signal = controller.signal;
        pending.value = true;
        failure.value = '';
        try {
          const result = await props.create(label, { signal });
          if (current !== revision || signal.aborted) return;
          if (
            !result ||
            !['string', 'number'].includes(typeof result.value) ||
            (typeof result.value === 'number' && !Number.isFinite(result.value)) ||
            typeof result.label !== 'string' ||
            !result.label.trim() ||
            result.disabled
          )
            throw new Error('创建结果无效，请返回可选择的选项');
          const existing = options.value.find(
            (option) =>
              option.value === result.value || normalize(option.label) === normalize(result.label),
          );
          if (!existing && result.label.trim().length > limit.value)
            throw new Error(`名称最多 ${limit.value} 个字符`);
          if (existing?.disabled) throw new Error('此选项已存在且不可选择');
          const option = existing ?? { ...result, label: result.label.trim() };
          if (!existing) created.value.push(option);
          pending.value = false;
          controller = undefined;
          query.value = '';
          if (!props.multiple) close();
          const values = selected.value;
          const value = props.multiple
            ? values.includes(option.value)
              ? [...values]
              : [...values, option.value]
            : option.value;
          if (!existing) emit('created', option);
          if (current !== revision || props.disabled) return;
          if (props.multiple || value !== props.modelValue) publish(value);
          if (open.value || document.activeElement === anchor.value) focus();
        } catch (reason) {
          if (current !== revision || signal.aborted) return;
          failure.value =
            reason instanceof Error && reason.message ? reason.message : '创建失败，请重试';
          emit('create-error', reason);
        } finally {
          if (current === revision) {
            pending.value = false;
            controller = undefined;
          }
        }
      };
      const move = async (key: string) => {
        await expand();
        const list = enabled.value;
        const index = list.indexOf(active.value);
        active.value =
          key === 'ArrowDown'
            ? (list[(index + 1) % list.length] ?? -1)
            : (list[(index < 0 ? list.length : index) - 1] ?? list[list.length - 1] ?? -1);
        await nextTick();
        Array.from(panel.value?.querySelectorAll<HTMLElement>('[role="option"]') ?? [])
          .find((element) => element.id === `${id}-option-${active.value}`)
          ?.scrollIntoView?.({ block: 'nearest' });
      };
      return () => {
        const message = lengthError.value || failure.value || props.error;
        return h(
          'div',
          { class: ['au-creatable-select', { 'au-creatable-select--error': !!message }] },
          [
            h('label', { class: 'au-creatable-select__label', for: id }, props.label),
            h('div', { class: 'au-creatable-select__control' }, [
              h('input', {
                ref: anchor,
                id,
                role: 'combobox',
                type: 'text',
                class: 'au-creatable-select__input',
                autocomplete: 'off',
                maxlength: limit.value,
                value: open.value ? query.value : display.value,
                placeholder: open.value && display.value ? display.value : props.placeholder,
                disabled: props.disabled,
                readonly: pending.value,
                'aria-autocomplete': 'list',
                'aria-expanded': open.value,
                'aria-controls': open.value ? `${id}-list` : undefined,
                'aria-activedescendant':
                  open.value && active.value >= 0 ? `${id}-option-${active.value}` : undefined,
                'aria-invalid': !!message,
                'aria-describedby': message ? `${id}-error` : undefined,
                'aria-busy': pending.value,
                onClick: () => void expand(),
                onFocus: (event: FocusEvent) => {
                  if (!open.value) (event.target as HTMLInputElement).select();
                },
                onCompositionstart: () => {
                  composing = true;
                },
                onCompositionend: (event: CompositionEvent) => {
                  composing = false;
                  if (!pending.value && !props.disabled)
                    query.value = (event.target as HTMLInputElement).value;
                },
                onInput: (event: Event) => {
                  if (pending.value || props.disabled) return;
                  query.value = (event.target as HTMLInputElement).value;
                  if (!open.value) void expand();
                },
                onKeydown: (event: KeyboardEvent) => {
                  if (event.isComposing || composing) {
                    if (event.key === 'Escape') event.stopPropagation();
                    return;
                  }
                  if (props.disabled) return;
                  if (event.key === 'Enter') event.preventDefault();
                  if (pending.value) return;
                  if (['ArrowDown', 'ArrowUp'].includes(event.key)) {
                    event.preventDefault();
                    void move(event.key);
                  }
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    if (!open.value) {
                      void expand();
                      return;
                    }
                    if (active.value >= 0 && active.value < filtered.value.length)
                      choose(filtered.value[active.value]);
                    else if (canCreate.value) void create();
                    else {
                      const option = filtered.value.find((item) => !item.disabled);
                      if (option) choose(option);
                    }
                  }
                },
              }),
              props.clearable && selected.value.length
                ? h(
                    'button',
                    {
                      class: 'au-creatable-select__clear',
                      type: 'button',
                      disabled: props.disabled || pending.value,
                      'aria-label': `清空${props.label}`,
                      onClick: () => {
                        if (props.disabled || pending.value) return;
                        query.value = '';
                        publish(props.multiple ? [] : undefined);
                        close();
                        focus();
                      },
                    },
                    h(Icon, { name: 'close', size: 14 }),
                  )
                : null,
              h(Icon, { name: 'chevron-down', size: 16, class: 'au-creatable-select__chevron' }),
            ]),
            message
              ? h(
                  'span',
                  { id: `${id}-error`, class: 'au-creatable-select__error', role: 'alert' },
                  message,
                )
              : null,
            pending.value
              ? h('span', { class: 'au-creatable-select__status', role: 'status' }, '正在创建…')
              : null,
            open.value
              ? h(
                  Teleport,
                  { to: 'body' },
                  h(
                    'div',
                    {
                      ref: panel,
                      class: 'au-creatable-select__panel',
                      style: { ...position.value, width: position.value.minWidth },
                      onMousedown: (event: MouseEvent) => event.preventDefault(),
                    },
                    [
                      h(
                        'div',
                        {
                          id: `${id}-list`,
                          role: 'listbox',
                          'aria-label': props.label,
                          'aria-multiselectable': props.multiple || undefined,
                        },
                        [
                          ...filtered.value.map((option, index) =>
                            h(
                              'div',
                              {
                                id: `${id}-option-${index}`,
                                key: `${typeof option.value}:${option.value}`,
                                role: 'option',
                                title: option.label,
                                class: [
                                  'au-creatable-select__option',
                                  { 'au-creatable-select__option--active': active.value === index },
                                ],
                                'aria-selected': selected.value.includes(option.value),
                                'aria-disabled': option.disabled || pending.value,
                                onClick: () => choose(option),
                              },
                              [
                                h('span', {}, option.label),
                                selected.value.includes(option.value)
                                  ? h(Icon, { name: 'check', size: 15 })
                                  : null,
                              ],
                            ),
                          ),
                          canCreate.value
                            ? h(
                                'div',
                                {
                                  id: `${id}-option-${filtered.value.length}`,
                                  role: 'option',
                                  title: `创建“${query.value.trim()}”`,
                                  class: [
                                    'au-creatable-select__option',
                                    'au-creatable-select__create',
                                    {
                                      'au-creatable-select__option--active':
                                        active.value === filtered.value.length,
                                    },
                                  ],
                                  'aria-selected': false,
                                  'aria-disabled': pending.value,
                                  onClick: () => void create(),
                                },
                                [
                                  h(Icon, { name: 'plus', size: 15 }),
                                  h(
                                    'span',
                                    {},
                                    pending.value ? '正在创建…' : `创建“${query.value.trim()}”`,
                                  ),
                                ],
                              )
                            : null,
                        ],
                      ),
                      !filtered.value.length && !canCreate.value
                        ? h('span', { class: 'au-creatable-select__empty' }, '输入名称以创建选项')
                        : null,
                    ],
                  ),
                )
              : null,
          ],
        );
      };
    },
  }),
  'AuCreatableSelect',
);
