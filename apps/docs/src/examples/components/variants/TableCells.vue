<script setup lang="ts">
import { ref } from 'vue';
import { Table, Tag, Button, type TableColumn } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const columns: TableColumn[] = [
  { key: 'name', title: '项目' },
  { key: 'status', title: '状态' },
  { key: 'action', title: '操作' },
];
const rows = [
  { id: 1, name: '组件库', status: '已发布' },
  { id: 2, name: '工具函数', status: '进行中' },
];
const selected = ref('');
</script>
<template>
  <Table :columns="columns" :data="rows" caption="自定义单元格">
    <template #cell-status="{ value }"
      ><Tag :tone="value === '已发布' ? 'success' : 'warning'">{{ value }}</Tag></template
    >
    <template #cell-action="{ row }"
      ><Button size="small" variant="ghost" @click="selected = String(row.name)"
        >查看详情</Button
      ></template
    >
  </Table>
  <p role="status">{{ selected ? '正在查看：' + selected : '点击查看详情' }}</p>
</template>
