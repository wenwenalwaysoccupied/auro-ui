import { computed, defineComponent, h, nextTick, ref, watch, type PropType } from 'vue';
import { chevron } from './chevron.js';
import { dateString, parseDate, type DateRange } from './date-range.js';

const moveDay = (value: string, offset: number) => {
  const date = parseDate(value)!;
  date.setUTCDate(date.getUTCDate() + offset);
  const result = dateString(date);
  return parseDate(result) ? result : value;
};
const moveMonth = (value: string, offset: number) => {
  const date = parseDate(value)!;
  const day = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + offset);
  if (date.getUTCFullYear() < 1 || date.getUTCFullYear() > 9999) return value;
  const last = new Date(date);
  last.setUTCMonth(last.getUTCMonth() + 1, 0);
  date.setUTCDate(Math.min(day, last.getUTCDate()));
  return dateString(date);
};

/** Internal date-only calendar; the parent owns the range draft and confirmation. */
export const DateCalendar = defineComponent({
  name: 'AuDateCalendar',
  props: {
    value: { type: String, default: undefined },
    today: { type: String, required: true },
    min: { type: String, default: undefined },
    max: { type: String, default: undefined },
    range: { type: Array as unknown as PropType<DateRange>, default: undefined },
    label: { type: String, required: true },
  },
  emits: { select: (_value: string) => true },
  setup(props, { emit }) {
    const root = ref<HTMLElement>();
    const focused = ref('');
    const month = ref('');
    const lower = computed(() => (props.min && parseDate(props.min) ? props.min : '0001-01-01'));
    const upper = computed(() => (props.max && parseDate(props.max) ? props.max : '9999-12-31'));
    const allowed = (value: string) =>
      !!parseDate(value) && value >= lower.value && value <= upper.value;
    const clamp = (value: string) =>
      value < lower.value ? lower.value : value > upper.value ? upper.value : value;
    watch(
      () => [props.value, props.today, props.min, props.max],
      () => {
        const initial = [props.value, props.today, lower.value].find(
          (value) => value && parseDate(value),
        )!;
        focused.value = clamp(initial);
        month.value = focused.value.slice(0, 7);
      },
      { immediate: true },
    );
    const days = computed(() => {
      const first = `${month.value}-01`;
      const weekday = (parseDate(first)!.getUTCDay() + 6) % 7;
      return Array.from({ length: 42 }, (_, index) => {
        const date = parseDate(first)!;
        date.setUTCDate(1 - weekday + index);
        const value = dateString(date);
        return { value, day: date.getUTCDate(), valid: !!parseDate(value) };
      });
    });
    const focusDay = async (value: string) => {
      focused.value = clamp(value);
      month.value = focused.value.slice(0, 7);
      await nextTick();
      root.value?.querySelector<HTMLButtonElement>(`[data-date="${focused.value}"]`)?.focus();
    };
    const navigate = (offset: number) => {
      const target = moveMonth(`${month.value}-01`, offset);
      month.value = clamp(target).slice(0, 7);
      focused.value = clamp(`${month.value}-01`);
    };
    const keyboard = (event: KeyboardEvent, value: string) => {
      const weekday = (parseDate(value)!.getUTCDay() + 6) % 7;
      let next: string | undefined;
      if (event.key === 'ArrowLeft') next = moveDay(value, -1);
      if (event.key === 'ArrowRight') next = moveDay(value, 1);
      if (event.key === 'ArrowUp') next = moveDay(value, -7);
      if (event.key === 'ArrowDown') next = moveDay(value, 7);
      if (event.key === 'Home') next = moveDay(value, -weekday);
      if (event.key === 'End') next = moveDay(value, 6 - weekday);
      if (event.key === 'PageUp') next = moveMonth(value, event.shiftKey ? -12 : -1);
      if (event.key === 'PageDown') next = moveMonth(value, event.shiftKey ? 12 : 1);
      if (next) {
        event.preventDefault();
        event.stopPropagation();
        void focusDay(next);
      }
    };
    return () =>
      h('div', { ref: root, class: 'au-date-range-picker__calendar' }, [
        h('div', { class: 'au-date-range-picker__month-heading' }, [
          h(
            'button',
            {
              type: 'button',
              class: 'au-date-range-picker__month-nav',
              'aria-label': '上个月',
              disabled: month.value <= lower.value.slice(0, 7),
              onClick: () => navigate(-1),
            },
            chevron('left', 16),
          ),
          h(
            'strong',
            { 'aria-live': 'polite' },
            `${Number(month.value.slice(0, 4))}年 ${Number(month.value.slice(5))}月`,
          ),
          h(
            'button',
            {
              type: 'button',
              class: 'au-date-range-picker__month-nav',
              'aria-label': '下个月',
              disabled: month.value >= upper.value.slice(0, 7),
              onClick: () => navigate(1),
            },
            chevron('right', 16),
          ),
        ]),
        h(
          'table',
          { role: 'grid', 'aria-label': props.label, class: 'au-date-range-picker__grid' },
          [
            h(
              'thead',
              {},
              h(
                'tr',
                {},
                ['一', '二', '三', '四', '五', '六', '日'].map((day) =>
                  h('th', { scope: 'col' }, day),
                ),
              ),
            ),
            h(
              'tbody',
              {},
              Array.from({ length: 6 }, (_, row) =>
                h(
                  'tr',
                  {},
                  days.value.slice(row * 7, row * 7 + 7).map(({ value, day, valid }) => {
                    const selected = value === props.value;
                    const range = props.range;
                    const inRange =
                      !!range &&
                      !!parseDate(range[0]) &&
                      !!parseDate(range[1]) &&
                      value >= range[0] &&
                      value <= range[1];
                    return h(
                      'td',
                      {
                        'aria-selected': selected,
                        class: {
                          'au-date-range-picker__in-range': valid && inRange,
                          'au-date-range-picker__range-start': value === range?.[0],
                          'au-date-range-picker__range-end': value === range?.[1],
                        },
                      },
                      valid
                        ? h(
                            'button',
                            {
                              type: 'button',
                              class: [
                                'au-date-range-picker__day',
                                {
                                  'au-date-range-picker__day--outside':
                                    value.slice(0, 7) !== month.value,
                                  'au-date-range-picker__day--selected': selected,
                                  'au-date-range-picker__day--today': value === props.today,
                                },
                              ],
                              'data-date': value,
                              'aria-label': value,
                              'aria-current': value === props.today ? 'date' : undefined,
                              disabled: !allowed(value),
                              tabindex: focused.value === value ? 0 : -1,
                              onFocus: () => {
                                focused.value = value;
                              },
                              onClick: () => {
                                if (allowed(value)) emit('select', value);
                              },
                              onKeydown: (event: KeyboardEvent) => keyboard(event, value),
                            },
                            String(day),
                          )
                        : undefined,
                    );
                  }),
                ),
              ),
            ),
          ],
        ),
        h('div', { class: 'au-date-range-picker__calendar-footer' }, [
          h('span', {}, props.label),
          h(
            'button',
            {
              type: 'button',
              class: 'au-date-range-picker__today',
              disabled: !allowed(props.today),
              onClick: () => {
                if (allowed(props.today)) emit('select', props.today);
              },
            },
            '今天',
          ),
        ]),
      ]);
  },
});
