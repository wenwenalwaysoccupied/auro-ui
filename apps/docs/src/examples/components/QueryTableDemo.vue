<script setup lang="ts">
import { QueryTable, Tag, type TableColumn } from '@aurorz/ui';
const columns: TableColumn[] = [
  { key: 'name', title: '项目名称', sortable: true },
  { key: 'owner', title: '负责人' },
  { key: 'status', title: '状态' },
  { key: 'updated', title: '最近更新', sortable: true },
];
const rows = [
  { id: 1, name: 'Auro Design System', owner: '林一', status: '进行中', updated: '2026-12-16' },
  { id: 2, name: '品牌官网焕新', owner: '陈晨', status: '已完成', updated: '2026-12-15' },
  { id: 3, name: '数据工作台', owner: '周宁', status: '进行中', updated: '2026-12-14' },
  { id: 4, name: '移动端体验优化', owner: '许禾', status: '待开始', updated: '2026-12-12' },
  { id: 5, name: '组件文档整理', owner: '林一', status: '已完成', updated: '2026-12-10' },
  { id: 6, name: '开发者工具', owner: '周宁', status: '待开始', updated: '2026-12-09' },
];
import '@aurorz/ui/style.css';
</script>
<template>
  <QueryTable :columns="columns" :data="rows"
    ><template #cell-name="{ value }"
      ><span class="auro-project-name"
        ><span class="auro-project-dot"></span>{{ value }}</span
      ></template
    ><template #cell-status="{ value }"
      ><Tag :tone="value === '已完成' ? 'success' : value === '进行中' ? 'warning' : 'neutral'">{{
        value
      }}</Tag></template
    ></QueryTable
  >
</template>

<style scoped>
.auro-project-name {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  white-space: nowrap;
}

.auro-project-dot {
  width: 8px;
  height: 8px;
  border-radius: 2px;
  background: #b9c7b1;
}
</style>
