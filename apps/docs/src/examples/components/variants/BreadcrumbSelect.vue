<script setup lang="ts">
import { ref } from 'vue';
import { Breadcrumb, type BreadcrumbItem } from '@aurorz/ui';
import '@aurorz/ui/style.css';

const selected = ref('');
const items = [
  { key: 'workspace', label: '工作区' },
  { key: 'projects', label: '项目列表' },
  { key: 'current', label: '项目详情' },
];
function select(item: BreadcrumbItem) {
  selected.value = item.label;
}
</script>

<template>
  <Breadcrumb :items="items" @select="select" />
  <p v-if="selected">已选择：{{ selected }}</p>
</template>
