import { defineComponent, h, ref, computed, watch, type PropType } from 'vue';
import {
  installable,
  type TableColumn,
  type TableRow,
  type TableSort,
  type TableRowKey,
} from './shared.js';
import { sortRows } from '../internal/table-data.js';
import { Table } from './table.js';
import { Input } from './input.js';
import { Button } from './button.js';

export interface QueryTableChange {
  keyword: string;
  page: number;
  pageSize: number;
  sort: TableSort | null;
}
export const QueryTable = installable(
  defineComponent({
    name: 'AuQueryTable',
    props: {
      columns: { type: Array as PropType<TableColumn[]>, default: () => [] },
      data: { type: Array as PropType<TableRow[]>, default: () => [] },
      rowKey: { type: [String, Function] as PropType<TableRowKey>, default: 'id' },
      loading: Boolean,
      placeholder: { type: String, default: '搜索关键词…' },
      pageSize: { type: Number, default: 5 },
      page: { type: Number, default: undefined },
      remote: Boolean,
      total: { type: Number, default: 0 },
    },
    emits: {
      search: (_keyword: string) => true,
      reset: () => true,
      'update:page': (_page: number) => true,
      change: (_query: QueryTableChange) => true,
    },
    setup(props, { emit, slots }) {
      const input = ref('');
      const keyword = ref('');
      const localPage = ref(1);
      const sort = ref<TableSort | null>(null);
      const pageSize = computed(() =>
        Number.isFinite(props.pageSize) ? Math.max(1, Math.trunc(props.pageSize)) : 5,
      );
      const filtered = computed(() =>
        props.remote
          ? props.data
          : props.data.filter((row) =>
              props.columns.some((column) =>
                String(row[column.key] ?? '')
                  .toLocaleLowerCase()
                  .includes(keyword.value.toLocaleLowerCase()),
              ),
            ),
      );
      const count = computed(() =>
        props.remote
          ? Number.isFinite(props.total)
            ? Math.max(0, Math.trunc(props.total))
            : 0
          : filtered.value.length,
      );
      const pages = computed(() => Math.max(1, Math.ceil(count.value / pageSize.value)));
      const currentPage = computed(() => {
        const value = props.page ?? localPage.value;
        return Math.max(1, Math.min(Number.isFinite(value) ? Math.trunc(value) : 1, pages.value));
      });
      const ordered = computed(() => sortRows(filtered.value, props.columns, sort.value));
      const visible = computed(() =>
        props.remote
          ? props.data
          : ordered.value.slice(
              (currentPage.value - 1) * pageSize.value,
              currentPage.value * pageSize.value,
            ),
      );
      const notify = (page = currentPage.value) =>
        emit('change', {
          keyword: keyword.value,
          page,
          pageSize: pageSize.value,
          sort: sort.value,
        });
      const changePage = (value: number) => {
        const next = Math.max(1, Math.min(value, pages.value));
        localPage.value = next;
        emit('update:page', next);
        return next;
      };
      // Persist clamping so a later data expansion cannot resurrect an out-of-range page.
      watch(
        () => [pages.value, pageSize.value, props.page] as const,
        () => {
          const value = props.page ?? localPage.value;
          if (value !== currentPage.value) {
            changePage(currentPage.value);
            if (props.remote) notify();
          }
        },
      );
      const search = () => {
        if (props.loading) return;
        keyword.value = input.value.trim();
        const page = changePage(1);
        emit('search', keyword.value);
        notify(page);
      };
      const reset = () => {
        if (props.loading) return;
        input.value = '';
        keyword.value = '';
        sort.value = null;
        const page = changePage(1);
        emit('reset');
        notify(page);
      };
      const onSort = (value: TableSort | null) => {
        sort.value = value;
        const page = changePage(1);
        notify(page);
      };
      return () =>
        h('section', { class: 'au-query-table', 'aria-busy': props.loading }, [
          h(
            'form',
            {
              class: 'au-query-table__search',
              onSubmit: (event: Event) => {
                event.preventDefault();
                search();
              },
            },
            [
              h(Input, {
                modelValue: input.value,
                'onUpdate:modelValue': (value: string) => {
                  input.value = value;
                },
                placeholder: props.placeholder,
                'aria-label': '查询关键词',
                clearable: true,
              }),
              h(
                Button,
                { type: 'primary', htmlType: 'submit', loading: props.loading },
                () => '查询',
              ),
              h(Button, { onClick: reset, disabled: props.loading }, () => '重置'),
              slots.toolbar?.(),
            ],
          ),
          h(
            Table,
            {
              columns: props.columns,
              data: visible.value,
              rowKey: props.rowKey,
              loading: props.loading,
              manualSort: true,
              sort: sort.value,
              onSortChange: onSort,
            },
            slots,
          ),
          h('footer', { class: 'au-query-table__footer' }, [
            h('span', { role: 'status' }, `共 ${count.value} 条`),
            h('nav', { class: 'au-space', 'aria-label': '表格分页', style: { gap: '10px' } }, [
              h(
                Button,
                {
                  size: 'small',
                  disabled: currentPage.value <= 1 || props.loading,
                  onClick: () => notify(changePage(currentPage.value - 1)),
                },
                () => '上一页',
              ),
              h(
                'span',
                { 'aria-label': `第 ${currentPage.value} 页，共 ${pages.value} 页` },
                `${currentPage.value} / ${pages.value}`,
              ),
              h(
                Button,
                {
                  size: 'small',
                  disabled: currentPage.value >= pages.value || props.loading,
                  onClick: () => notify(changePage(currentPage.value + 1)),
                },
                () => '下一页',
              ),
            ]),
          ]),
        ]);
    },
  }),
  'AuQueryTable',
);
