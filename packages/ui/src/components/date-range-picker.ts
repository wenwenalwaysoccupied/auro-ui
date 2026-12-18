import {
  computed,
  defineComponent,
  h,
  nextTick,
  ref,
  Teleport,
  useId,
  watch,
  type PropType,
} from 'vue';
import { installable } from './shared.js';
import { Icon } from './icon.js';
import { DateCalendar } from '../internal/date-calendar.js';
import { useFloatingPanel } from '../internal/floating-panel.js';
import {
  localToday,
  parseDate,
  presetText,
  rangeDays,
  rangeError,
  resolveDateRange,
  type DateRange,
  type DateRangePreset,
} from '../internal/date-range.js';
export type { DateRange, DateRangePreset } from '../internal/date-range.js';

export const DateRangePicker = installable(
  defineComponent({
    name: 'AuDateRangePicker',
    props: {
      modelValue: { type: Array as unknown as PropType<DateRange | undefined>, default: undefined },
      label: { type: String, default: '日期范围' },
      placeholder: { type: String, default: '选择日期范围' },
      presets: {
        type: Array as PropType<DateRangePreset[]>,
        default: () => ['last7', 'last30', 'thisMonth', 'lastWeek'],
      },
      today: { type: String, default: undefined },
      min: { type: String, default: undefined },
      max: { type: String, default: undefined },
      disabled: Boolean,
      readonly: Boolean,
      clearable: Boolean,
    },
    emits: {
      'update:modelValue': (_value: DateRange | undefined) => true,
      change: (_value: DateRange | undefined) => true,
    },
    setup(props, { emit }) {
      const id = useId();
      const { anchor, panel, open, position, show, close } = useFloatingPanel(
        () => props.disabled || props.readonly,
        { width: 400, maxHeight: 560 },
      );
      const calendarIndex = ref<0 | 1>();
      const expression = ref('');
      const dates = ref<DateRange>(['', '']);
      const baseDate = ref('');
      const expressionInput = ref<HTMLInputElement>();
      let composing = false;
      const editable = () => !props.disabled && !props.readonly;
      const reset = () => {
        dates.value = props.modelValue ? [...props.modelValue] : ['', ''];
        expression.value = '';
        composing = false;
        calendarIndex.value = undefined;
        baseDate.value = props.today ?? localToday();
      };
      const candidate = computed<DateRange | undefined>(() =>
        expression.value.trim() ? resolveDateRange(expression.value, baseDate.value) : dates.value,
      );
      const error = computed(() => {
        if (!parseDate(baseDate.value)) return '参考日期无效';
        if (!candidate.value) return '未识别该范围，请输入“近 30 天”或直接选择日期';
        return rangeError(candidate.value, props.min, props.max);
      });
      const ready = computed(() => !!candidate.value && !error.value);
      const showPreview = computed(
        () =>
          calendarIndex.value === undefined &&
          !!(expression.value.trim() || dates.value[0] || dates.value[1]),
      );
      const expand = async () => {
        if (!editable()) return;
        reset();
        await show();
        if (open.value) expressionInput.value?.focus();
      };
      const cancel = () => {
        reset();
        close(true);
      };
      watch(
        () => props.modelValue,
        () => {
          if (open.value) reset();
        },
        { deep: true },
      );
      watch(
        () => props.today,
        () => {
          if (open.value) reset();
        },
      );
      watch(open, (value) => {
        if (!value) composing = false;
      });
      const publish = (value: DateRange | undefined) => {
        emit('update:modelValue', value);
        emit('change', value);
      };
      const confirm = () => {
        if (!editable() || !ready.value || composing || !candidate.value) return;
        const value: DateRange = [...candidate.value];
        close(true);
        if (props.modelValue?.[0] !== value[0] || props.modelValue?.[1] !== value[1])
          publish(value);
      };
      const keyboard = (event: KeyboardEvent) => {
        if (event.isComposing || composing) {
          if (event.key === 'Escape') event.stopPropagation();
          return;
        }
        if (
          event.key === 'Enter' &&
          (event.target === expressionInput.value ||
            (event.target as HTMLElement).tagName === 'INPUT')
        ) {
          event.preventDefault();
          confirm();
        }
        if (event.key !== 'Tab') return;
        const controls = Array.from(
          panel.value?.querySelectorAll<HTMLElement>(
            'button:not(:disabled):not([tabindex="-1"]), input:not(:disabled)',
          ) ?? [],
        );
        if (event.shiftKey && event.target === controls[0]) {
          event.preventDefault();
          controls.at(-1)?.focus();
        } else if (!event.shiftKey && event.target === controls.at(-1)) {
          event.preventDefault();
          controls[0]?.focus();
        }
        // The date editor stays open while Tab moves between its fields.
        event.stopPropagation();
      };
      const presets = computed(() =>
        [...new Set(props.presets)].filter((key) => Object.hasOwn(presetText, key)),
      );
      return () =>
        h('div', { class: 'au-date-range-picker' }, [
          h('span', { id: `${id}-label`, class: 'au-date-range-picker__label' }, props.label),
          h('div', { class: 'au-date-range-picker__control' }, [
            h(
              'button',
              {
                ref: anchor,
                type: 'button',
                class: 'au-date-range-picker__trigger',
                disabled: props.disabled,
                'aria-labelledby': `${id}-label`,
                'aria-haspopup': 'dialog',
                'aria-expanded': open.value,
                'aria-controls': open.value ? `${id}-panel` : undefined,
                'aria-disabled': props.readonly || undefined,
                onClick: () => {
                  if (!editable()) return;
                  if (open.value) close();
                  else void expand();
                },
                onKeydown: (event: KeyboardEvent) => {
                  if (event.key === 'ArrowDown') {
                    event.preventDefault();
                    void expand();
                  }
                },
              },
              [
                h(Icon, { name: 'calendar', size: 17 }),
                h(
                  'span',
                  {
                    class: [
                      'au-date-range-picker__value',
                      { 'au-date-range-picker__placeholder': !props.modelValue },
                    ],
                  },
                  props.modelValue
                    ? `${props.modelValue[0]} 至 ${props.modelValue[1]}`
                    : props.placeholder,
                ),
              ],
            ),
            props.clearable && props.modelValue
              ? h(
                  'button',
                  {
                    class: 'au-date-range-picker__clear',
                    type: 'button',
                    'aria-label': `清空${props.label}`,
                    disabled: !editable(),
                    onClick: () => {
                      if (!editable()) return;
                      close(true);
                      publish(undefined);
                    },
                  },
                  h(Icon, { name: 'close', size: 14 }),
                )
              : null,
          ]),
          open.value
            ? h(
                Teleport,
                { to: 'body' },
                h(
                  'div',
                  {
                    ref: panel,
                    id: `${id}-panel`,
                    role: 'dialog',
                    'aria-labelledby': `${id}-label`,
                    class: [
                      'au-date-range-picker__panel',
                      {
                        'au-date-range-picker__panel--calendar': calendarIndex.value !== undefined,
                      },
                    ],
                    style: { ...position.value, minWidth: '0px', width: '400px' },
                    onKeydown: keyboard,
                  },
                  [
                    calendarIndex.value === undefined
                      ? h('div', { class: 'au-date-range-picker__heading' }, [
                          h('strong', {}, '选择日期范围'),
                          h(
                            'span',
                            {},
                            `${props.today ? '按' : '今天'} ${baseDate.value}${props.today ? ' 计算' : ''}`,
                          ),
                        ])
                      : null,
                    calendarIndex.value === undefined && presets.value.length
                      ? h(
                          'div',
                          { class: 'au-date-range-picker__presets' },
                          presets.value.map((key) => {
                            const range = resolveDateRange(presetText[key], baseDate.value);
                            const unavailable = !range || !!rangeError(range, props.min, props.max);
                            const selected =
                              range &&
                              candidate.value &&
                              range[0] === candidate.value[0] &&
                              range[1] === candidate.value[1];
                            return h(
                              'button',
                              {
                                key,
                                class: 'au-date-range-picker__preset',
                                type: 'button',
                                disabled: unavailable,
                                'aria-pressed': !!selected,
                                title: unavailable ? '此范围超出可选日期' : undefined,
                                onClick: () => {
                                  if (!editable() || unavailable) return;
                                  dates.value = [...range];
                                  expression.value = '';
                                  calendarIndex.value = undefined;
                                },
                              },
                              presetText[key],
                            );
                          }),
                        )
                      : null,
                    calendarIndex.value === undefined
                      ? h(
                          'label',
                          { for: `${id}-expression`, class: 'au-date-range-picker__field-label' },
                          '输入范围',
                        )
                      : null,
                    calendarIndex.value === undefined
                      ? h('input', {
                          ref: expressionInput,
                          id: `${id}-expression`,
                          class: 'au-date-range-picker__expression',
                          type: 'text',
                          maxlength: 40,
                          value: expression.value,
                          autocomplete: 'off',
                          placeholder: '例如：近 30 天、上周一到周五',
                          'aria-invalid': !!expression.value.trim() && !!error.value,
                          'aria-describedby': showPreview.value ? `${id}-preview` : undefined,
                          onInput: (event: Event) => {
                            if (editable())
                              expression.value = (event.target as HTMLInputElement).value;
                          },
                          onCompositionstart: () => {
                            composing = true;
                          },
                          onCompositionend: () => {
                            composing = false;
                          },
                        })
                      : null,
                    h(
                      'div',
                      { class: 'au-date-range-picker__dates' },
                      ([0, 1] as const).map((index) =>
                        h('div', {}, [
                          h(
                            'label',
                            {
                              for: `${id}-date-${index}`,
                              class: 'au-date-range-picker__field-label',
                            },
                            index === 0 ? '开始日期' : '结束日期',
                          ),
                          h('div', { class: 'au-date-range-picker__date-control' }, [
                            h('input', {
                              id: `${id}-date-${index}`,
                              type: 'text',
                              placeholder: 'YYYY-MM-DD',
                              maxlength: 10,
                              autocomplete: 'off',
                              class: 'au-date-range-picker__date',
                              'aria-describedby': showPreview.value ? `${id}-preview` : undefined,
                              value: candidate.value?.[index] ?? dates.value[index],
                              'aria-invalid':
                                !!(candidate.value?.[index] || dates.value[index]) && !!error.value,
                              onKeydown: (event: KeyboardEvent) => {
                                if (event.altKey && event.key === 'ArrowDown') {
                                  event.preventDefault();
                                  calendarIndex.value = index;
                                }
                              },
                              onInput: (event: Event) => {
                                if (!editable()) return;
                                const next: DateRange = [...(candidate.value ?? dates.value)];
                                next[index] = (event.target as HTMLInputElement).value;
                                dates.value = next;
                                expression.value = '';
                              },
                            }),
                            h(
                              'button',
                              {
                                type: 'button',
                                class: 'au-date-range-picker__calendar-toggle',
                                'aria-label': index === 0 ? '选择开始日期' : '选择结束日期',
                                'aria-expanded': calendarIndex.value === index,
                                'aria-controls':
                                  calendarIndex.value === index ? `${id}-calendar` : undefined,
                                onClick: () => {
                                  calendarIndex.value =
                                    calendarIndex.value === index ? undefined : index;
                                },
                              },
                              h(Icon, { name: 'calendar', size: 16 }),
                            ),
                          ]),
                        ]),
                      ),
                    ),
                    calendarIndex.value !== undefined
                      ? h(DateCalendar, {
                          id: `${id}-calendar`,
                          value:
                            candidate.value?.[calendarIndex.value] ??
                            dates.value[calendarIndex.value],
                          today: baseDate.value,
                          min: props.min,
                          max: props.max,
                          range: candidate.value,
                          label: calendarIndex.value === 0 ? '选择开始日期' : '选择结束日期',
                          onSelect: async (value: string) => {
                            if (!editable() || calendarIndex.value === undefined) return;
                            const index = calendarIndex.value;
                            const next: DateRange = [...(candidate.value ?? dates.value)];
                            next[index] = value;
                            dates.value = next;
                            expression.value = '';
                            calendarIndex.value = undefined;
                            await nextTick();
                            panel.value
                              ?.querySelector<HTMLInputElement>(`[id="${id}-date-${index}"]`)
                              ?.focus();
                          },
                        })
                      : null,
                    showPreview.value
                      ? h(
                          'div',
                          {
                            id: `${id}-preview`,
                            class: [
                              'au-date-range-picker__preview',
                              {
                                'au-date-range-picker__preview--error':
                                  !ready.value &&
                                  !!(expression.value || dates.value[0] || dates.value[1]),
                              },
                            ],
                            role: 'status',
                          },
                          ready.value && candidate.value
                            ? `${candidate.value[0]} 至 ${candidate.value[1]}，共 ${rangeDays(candidate.value)} 天`
                            : error.value,
                        )
                      : null,
                    calendarIndex.value === undefined
                      ? h('div', { class: 'au-date-range-picker__actions' }, [
                          h(
                            'button',
                            {
                              class: 'au-date-range-picker__action',
                              type: 'button',
                              onClick: cancel,
                            },
                            '取消',
                          ),
                          h(
                            'button',
                            {
                              type: 'button',
                              class: 'au-date-range-picker__action au-date-range-picker__confirm',
                              disabled: !ready.value,
                              onClick: confirm,
                            },
                            '确认范围',
                          ),
                        ])
                      : null,
                  ],
                ),
              )
            : null,
        ]);
    },
  }),
  'AuDateRangePicker',
);
