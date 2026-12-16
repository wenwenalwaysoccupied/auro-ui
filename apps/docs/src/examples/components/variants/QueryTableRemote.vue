<script setup lang="ts">
import { ref, onUnmounted } from 'vue';
import { QueryTable, type TableColumn, type TableRow, type QueryTableChange } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const columns: TableColumn[] = [{ key: 'name', title: '名称', sortable: true }];
const allRows = Array.from({ length: 12 }, (_, index) => ({
  id: index + 1,
  name: '远程项目 ' + (index + 1),
}));
const rows = ref<TableRow[]>(allRows.slice(0, 3));
const total = ref(allRows.length);
const page = ref(1);
const loading = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;
function load(query: QueryTableChange) {
  clearTimeout(timer);
  loading.value = true;
  // 本地延时模拟服务端；接入接口时，将 query 作为请求参数。
  timer = setTimeout(() => {
    let filtered = allRows.filter((row) => row.name.includes(query.keyword));
    if (query.sort)
      filtered = [...filtered].sort(
        (a, b) =>
          a.name.localeCompare(b.name, 'zh-CN', { numeric: true }) *
          (query.sort?.direction === 'ascending' ? 1 : -1),
      );
    total.value = filtered.length;
    rows.value = filtered.slice((query.page - 1) * query.pageSize, query.page * query.pageSize);
    loading.value = false;
  }, 400);
}
onUnmounted(() => clearTimeout(timer));
</script>
<template>
  <QueryTable
    v-model:page="page"
    remote
    :columns="columns"
    :data="rows"
    :total="total"
    :page-size="3"
    :loading="loading"
    @change="load"
  />
</template>
