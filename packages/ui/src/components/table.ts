import { defineComponent, h, computed, ref, type PropType } from 'vue';
import {
  installable,
  type TableColumn,
  type TableRow,
  type TableSort,
  type TableRowKey,
} from './shared.js';
import { sortRows } from '../internal/table-data.js';
export const Table = installable(
  defineComponent({
    name: 'AuTable',
    props: {
      columns: { type: Array as PropType<TableColumn[]>, default: () => [] },
      data: { type: Array as PropType<TableRow[]>, default: () => [] },
      rowKey: { type: [String, Function] as PropType<TableRowKey>, default: 'id' },
      sort: { type: Object as PropType<TableSort | null>, default: undefined },
      manualSort: Boolean,
      loading: Boolean,
      emptyText: { type: String, default: '暂无数据' },
      caption: { type: String, default: undefined },
    },
    emits: {
      rowClick: (_row: TableRow) => true,
      sortChange: (_sort: TableSort | null) => true,
      'update:sort': (_sort: TableSort | null) => true,
    },
    setup(props, { slots, emit }) {
      const internalSort = ref<TableSort | null>(null);
      const sort = computed(() => (props.sort === undefined ? internalSort.value : props.sort));
      const rows = computed(() =>
        props.manualSort ? props.data : sortRows(props.data, props.columns, sort.value),
      );
      const changeSort = (column: TableColumn) => {
        const current = sort.value;
        const next: TableSort | null =
          current?.key !== column.key
            ? { key: column.key, direction: 'ascending' }
            : current.direction === 'ascending'
              ? { key: column.key, direction: 'descending' }
              : null;
        internalSort.value = next;
        emit('update:sort', next);
        emit('sortChange', next);
      };
      return () =>
        h('div', { class: 'au-table-wrap', 'aria-busy': props.loading }, [
          h('table', { class: 'au-table' }, [
            props.caption ? h('caption', {}, props.caption) : null,
            h(
              'thead',
              {},
              h(
                'tr',
                {},
                props.columns.map((column) =>
                  h(
                    'th',
                    {
                      key: column.key,
                      scope: 'col',
                      style: { width: column.width, textAlign: column.align },
                      'aria-sort': column.sortable
                        ? sort.value?.key === column.key
                          ? sort.value.direction
                          : 'none'
                        : undefined,
                    },
                    column.sortable
                      ? h(
                          'button',
                          {
                            class: 'au-table__sort',
                            type: 'button',
                            'aria-label': `${column.title}：${sort.value?.key === column.key ? (sort.value.direction === 'ascending' ? '切换为降序' : '取消排序') : '切换为升序'}`,
                            onClick: () => changeSort(column),
                          },
                          [
                            slots[`header-${column.key}`]?.({ column }) ?? column.title,
                            h(
                              'svg',
                              {
                                class: 'au-table__sort-icon',
                                viewBox: '0 0 16 20',
                                width: 16,
                                height: 20,
                                'aria-hidden': 'true',
                                focusable: 'false',
                              },
                              [
                                h('path', {
                                  d: 'm4 7 4-4 4 4',
                                  class: {
                                    'au-table__sort-active':
                                      sort.value?.key === column.key &&
                                      sort.value.direction === 'ascending',
                                  },
                                }),
                                h('path', {
                                  d: 'm4 13 4 4 4-4',
                                  class: {
                                    'au-table__sort-active':
                                      sort.value?.key === column.key &&
                                      sort.value.direction === 'descending',
                                  },
                                }),
                              ],
                            ),
                          ],
                        )
                      : (slots[`header-${column.key}`]?.({ column }) ?? column.title),
                  ),
                ),
              ),
            ),
            h(
              'tbody',
              {},
              props.loading
                ? h(
                    'tr',
                    {},
                    h(
                      'td',
                      {
                        colspan: Math.max(1, props.columns.length),
                        class: 'au-table__empty',
                        role: 'status',
                      },
                      '加载中…',
                    ),
                  )
                : !rows.value.length
                  ? h(
                      'tr',
                      {},
                      h(
                        'td',
                        { colspan: Math.max(1, props.columns.length), class: 'au-table__empty' },
                        slots.empty?.() ?? props.emptyText,
                      ),
                    )
                  : rows.value.map((row, index) =>
                      h(
                        'tr',
                        {
                          key:
                            typeof props.rowKey === 'function'
                              ? props.rowKey(row, index)
                              : String(row[props.rowKey] ?? index),
                          onClick: () => emit('rowClick', row),
                        },
                        props.columns.map((column) =>
                          h(
                            'td',
                            { key: column.key, style: { textAlign: column.align } },
                            slots[`cell-${column.key}`]?.({ row, value: row[column.key], index }) ??
                              String(row[column.key] ?? ''),
                          ),
                        ),
                      ),
                    ),
            ),
          ]),
        ]);
    },
  }),
  'AuTable',
);
