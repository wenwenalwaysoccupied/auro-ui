<script setup lang="ts">
import { ref } from 'vue';
import { Table, Button, type TableColumn, type TableSort, type TableRow } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const columns: TableColumn[] = [
  { key: 'name', title: '名称' },
  { key: 'count', title: '下载量', sortable: true },
];
const rows = [
  { id: 1, name: 'Button', count: 320 },
  { id: 2, name: 'Input', count: 180 },
  { id: 3, name: 'Table', count: 260 },
];
const sort = ref<TableSort | null>({ key: 'count', direction: 'descending' });
const selected = ref('');
function select(row: TableRow) {
  selected.value = String(row.name);
}
</script>
<template>
  <Button style="margin-bottom: 16px" @click="sort = null">清除排序</Button>
  <Table
    v-model:sort="sort"
    :columns="columns"
    :data="rows"
    caption="下载量排序"
    @row-click="select"
  />
  <p role="status">
    {{
      sort ? '下载量：' + (sort.direction === 'ascending' ? '从少到多' : '从多到少') : '未排序'
    }}；{{ selected ? '已选 ' + selected : '可点击数据行' }}
  </p>
</template>
