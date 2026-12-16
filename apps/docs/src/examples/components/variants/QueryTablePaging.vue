<script setup lang="ts">
import { ref } from 'vue';
import { QueryTable, type TableColumn } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const page = ref(1);
const columns: TableColumn[] = [
  { key: 'name', title: '名称', sortable: true },
  { key: 'owner', title: '负责人' },
];
const rows = Array.from({ length: 8 }, (_, index) => ({
  id: index + 1,
  name: '项目 ' + (index + 1),
  owner: index % 2 ? '林一' : '周宁',
}));
</script>
<template>
  <QueryTable
    v-model:page="page"
    :columns="columns"
    :data="rows"
    :page-size="3"
    placeholder="搜索名称或负责人"
  />
  <p role="status">当前绑定页码：{{ page }}；查询会回到第一页。</p>
</template>
