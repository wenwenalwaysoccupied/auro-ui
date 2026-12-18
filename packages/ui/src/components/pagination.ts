import { computed, defineComponent, h, ref } from 'vue';
import { Icon } from './icon.js';
import { installable } from './shared.js';

export interface PaginationChange {
  page: number;
  pageSize: number;
}
const integer = (value: number, fallback: number, minimum: number) =>
  Number.isFinite(value)
    ? Math.min(Number.MAX_SAFE_INTEGER, Math.max(minimum, Math.floor(value)))
    : fallback;

export const Pagination = installable(
  defineComponent({
    name: 'AuPagination',
    props: {
      modelValue: { type: Number, default: 1 },
      total: { type: Number, default: 0 },
      pageSize: { type: Number, default: 10 },
      disabled: Boolean,
      simple: Boolean,
      showTotal: Boolean,
      showJumper: Boolean,
      label: { type: String, default: '分页' },
    },
    emits: {
      'update:modelValue': (_page: number) => true,
      change: (_result: PaginationChange) => true,
    },
    setup(props, { emit }) {
      const total = computed(() => integer(props.total, 0, 0));
      const pageSize = computed(() => integer(props.pageSize, 10, 1));
      const pages = computed(() => Math.max(1, Math.ceil(total.value / pageSize.value)));
      const current = computed(() => Math.min(pages.value, integer(props.modelValue, 1, 1)));
      const draft = ref('');
      const change = (page: number) => {
        if (props.disabled) return;
        const next = Math.max(1, Math.min(pages.value, page));
        if (next === current.value) return;
        emit('update:modelValue', next);
        emit('change', { page: next, pageSize: pageSize.value });
      };
      const items = computed(() => {
        if (pages.value <= 7) return Array.from({ length: pages.value }, (_, index) => index + 1);
        const start = Math.max(2, Math.min(current.value - 1, pages.value - 4));
        const end = Math.min(pages.value - 1, Math.max(current.value + 1, 5));
        const numbers = new Set([1, pages.value]);
        for (let page = start; page <= end; page++) numbers.add(page);
        const result: (number | string)[] = [];
        let previous = 0;
        for (const page of [...numbers].sort((a, b) => a - b)) {
          if (page - previous === 2) result.push(page - 1);
          else if (page - previous > 2) result.push(`gap-${page}`);
          result.push(page);
          previous = page;
        }
        return result;
      });
      const jump = () => {
        if (props.disabled || !/^\d+$/.test(draft.value.trim())) return;
        const page = Number(draft.value.trim());
        if (!Number.isSafeInteger(page)) return;
        change(page);
        draft.value = '';
      };
      return () =>
        h(
          'nav',
          { class: 'au-pagination', 'aria-label': props.label, 'aria-disabled': props.disabled },
          [
            props.showTotal
              ? h('span', { class: 'au-pagination__total' }, `共 ${total.value} 条`)
              : null,
            h('div', { class: 'au-pagination__controls' }, [
              h(
                'button',
                {
                  class: 'au-pagination__button',
                  type: 'button',
                  'aria-label': '上一页',
                  disabled: props.disabled || current.value <= 1,
                  onClick: () => change(current.value - 1),
                },
                h(Icon, { name: 'chevron-left', size: 16 }),
              ),

              h(
                'span',
                {
                  class: [
                    'au-pagination__position',
                    { 'au-pagination__position--compact': !props.simple },
                  ],
                  'aria-label': `第 ${current.value} 页，共 ${pages.value} 页`,
                },
                `${current.value} / ${pages.value}`,
              ),
              !props.simple
                ? h(
                    'span',
                    { class: 'au-pagination__pages' },
                    items.value.map((item) =>
                      typeof item === 'number'
                        ? h(
                            'button',
                            {
                              key: item,
                              type: 'button',
                              class: [
                                'au-pagination__button',
                                { 'au-pagination__button--current': current.value === item },
                              ],
                              'aria-label': `第 ${item} 页`,
                              'aria-current': item === current.value ? 'page' : undefined,
                              disabled: props.disabled,
                              onClick: () => change(item),
                            },
                            String(item),
                          )
                        : h(
                            'span',
                            { key: item, class: 'au-pagination__ellipsis', 'aria-hidden': 'true' },
                            '…',
                          ),
                    ),
                  )
                : null,
              h(
                'button',
                {
                  class: 'au-pagination__button',
                  type: 'button',
                  'aria-label': '下一页',
                  disabled: props.disabled || current.value >= pages.value,
                  onClick: () => change(current.value + 1),
                },
                h(Icon, { name: 'chevron-right', size: 16 }),
              ),
            ]),
            props.showJumper
              ? h('div', { class: 'au-pagination__jumper' }, [
                  h('span', {}, '跳至'),
                  h('input', {
                    class: 'au-pagination__input',
                    type: 'text',
                    inputMode: 'numeric',
                    'aria-label': '跳转页码',
                    autocomplete: 'off',
                    disabled: props.disabled,
                    value: draft.value,
                    onInput: (event: Event) => {
                      draft.value = (event.target as HTMLInputElement).value;
                    },
                    onKeydown: (event: KeyboardEvent) => {
                      if (event.key === 'Enter') {
                        event.preventDefault();
                        if (!event.isComposing) jump();
                      }
                    },
                  }),
                  h('span', {}, '页'),
                  h(
                    'button',
                    {
                      class: 'au-pagination__button',
                      type: 'button',
                      disabled: props.disabled,
                      onClick: jump,
                    },
                    '确定',
                  ),
                ])
              : null,
          ],
        );
    },
  }),
  'AuPagination',
);
