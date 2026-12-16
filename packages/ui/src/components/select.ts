import { computed, defineComponent, h, ref, Teleport, useId, type PropType } from 'vue';
import { installable, type ChoiceOption, type ChoiceValue } from './shared.js';
import { chevron } from '../internal/chevron.js';
import { useFloatingPanel } from '../internal/floating-panel.js';
export type SelectValue = ChoiceValue | ChoiceValue[] | undefined;
export const Select = installable(
  defineComponent({
    name: 'AuSelect',
    props: {
      modelValue: { type: [String, Number, Array] as PropType<SelectValue>, default: undefined },
      options: { type: Array as PropType<ChoiceOption[]>, default: () => [] },
      label: { type: String, default: '请选择' },
      placeholder: { type: String, default: '请选择' },
      multiple: Boolean,
      searchable: Boolean,
      clearable: Boolean,
      disabled: Boolean,
      error: { type: String, default: undefined },
      emptyText: { type: String, default: '没有匹配的选项' },
    },
    emits: {
      'update:modelValue': (_value: SelectValue) => true,
      change: (_value: SelectValue) => true,
    },
    setup(props, { emit, slots }) {
      const id = useId();
      const { anchor, panel, open, position, show, close } = useFloatingPanel(() => props.disabled);
      const query = ref('');
      const search = ref<HTMLInputElement>();
      const selected = computed(() =>
        props.modelValue === undefined
          ? []
          : Array.isArray(props.modelValue)
            ? props.modelValue
            : [props.modelValue],
      );
      const filtered = computed(() =>
        props.options.filter((option) =>
          option.label.toLocaleLowerCase().includes(query.value.toLocaleLowerCase()),
        ),
      );
      const publish = (value: SelectValue) => {
        emit('update:modelValue', value);
        emit('change', value);
      };
      const choose = (option: ChoiceOption) => {
        if (props.disabled || option.disabled) return;
        publish(
          props.multiple
            ? selected.value.includes(option.value)
              ? selected.value.filter((value) => value !== option.value)
              : [...selected.value, option.value]
            : option.value,
        );
        if (!props.multiple) close(true);
      };
      const focusOption = (last = false) => {
        const options = panel.value?.querySelectorAll<HTMLButtonElement>(
          '[role="option"]:not(:disabled)',
        );
        (last ? options?.[options.length - 1] : options?.[0])?.focus();
      };
      const expand = async (last = false) => {
        query.value = '';
        await show();
        if (!open.value) return;
        if (props.searchable) search.value?.focus();
        else focusOption(last);
      };
      const keyboard = (event: KeyboardEvent) => {
        if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
        // Home/End in the search box retain normal text-editing behavior.
        if (event.target === search.value && ['Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const options = Array.from(
          panel.value?.querySelectorAll<HTMLButtonElement>('[role="option"]:not(:disabled)') ?? [],
        );
        const current = options.indexOf(event.target as HTMLButtonElement);
        const index =
          event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? options.length - 1
              : current < 0
                ? event.key === 'ArrowUp'
                  ? options.length - 1
                  : 0
                : (current + (event.key === 'ArrowUp' ? -1 : 1) + options.length) % options.length;
        options[index]?.focus();
      };
      return () =>
        h('div', { class: ['au-select', { 'au-select--error': props.error }] }, [
          h('span', { id: `${id}-label`, class: 'au-select__label' }, props.label),
          h('div', { class: 'au-select__control' }, [
            h(
              'button',
              {
                ref: anchor,
                type: 'button',
                role: 'combobox',
                class: 'au-select__trigger',
                disabled: props.disabled,
                'aria-labelledby': `${id}-label`,
                'aria-expanded': open.value,
                'aria-controls': open.value ? `${id}-list` : undefined,
                'aria-haspopup': 'listbox',
                'aria-invalid': !!props.error,
                'aria-describedby': props.error ? `${id}-error` : undefined,
                onClick: () => (open.value ? close() : void expand()),
                onKeydown: (event: KeyboardEvent) => {
                  if (['ArrowDown', 'ArrowUp'].includes(event.key)) {
                    event.preventDefault();
                    void expand(event.key === 'ArrowUp');
                  }
                },
              },
              [
                h(
                  'span',
                  {
                    class: [
                      'au-select__value',
                      { 'au-select__placeholder': !selected.value.length },
                    ],
                  },
                  selected.value.length
                    ? selected.value
                        .map(
                          (value) =>
                            props.options.find((option) => option.value === value)?.label ??
                            String(value),
                        )
                        .join('、')
                    : props.placeholder,
                ),
                chevron('down', 16),
              ],
            ),
            props.clearable && selected.value.length
              ? h(
                  'button',
                  {
                    type: 'button',
                    class: 'au-select__clear',
                    'aria-label': `清空${props.label}`,
                    disabled: props.disabled,
                    onClick: () => {
                      publish(props.multiple ? [] : undefined);
                      anchor.value?.focus();
                    },
                  },
                  '×',
                )
              : null,
          ]),
          props.error
            ? h(
                'span',
                { id: `${id}-error`, class: 'au-select__error', role: 'alert' },
                props.error,
              )
            : null,
          open.value
            ? h(
                Teleport,
                { to: 'body' },
                h(
                  'div',
                  {
                    ref: panel,
                    class: 'au-select__panel',
                    style: position.value,
                    onKeydown: keyboard,
                  },
                  [
                    props.searchable
                      ? h('input', {
                          ref: search,
                          class: 'au-select__search',
                          value: query.value,
                          placeholder: '搜索选项',
                          'aria-label': `搜索${props.label}`,
                          onInput: (event: Event) => {
                            query.value = (event.target as HTMLInputElement).value;
                          },
                        })
                      : null,
                    h(
                      'div',
                      {
                        id: `${id}-list`,
                        role: 'listbox',
                        'aria-labelledby': `${id}-label`,
                        'aria-multiselectable': props.multiple || undefined,
                      },
                      filtered.value.length
                        ? filtered.value.map((option) =>
                            h(
                              'button',
                              {
                                key: option.value,
                                type: 'button',
                                role: 'option',
                                tabindex: -1,
                                class: 'au-select__option',
                                disabled: option.disabled,
                                'aria-selected': selected.value.includes(option.value),
                                onClick: () => choose(option),
                              },
                              [
                                slots.option?.({
                                  option,
                                  selected: selected.value.includes(option.value),
                                }) ?? option.label,
                                selected.value.includes(option.value)
                                  ? h('span', { 'aria-hidden': 'true' }, '✓')
                                  : null,
                              ],
                            ),
                          )
                        : h('p', { class: 'au-select__empty', role: 'status' }, props.emptyText),
                    ),
                  ],
                ),
              )
            : null,
        ]);
    },
  }),
  'AuSelect',
);
