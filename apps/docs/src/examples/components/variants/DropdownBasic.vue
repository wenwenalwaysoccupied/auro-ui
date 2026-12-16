<script setup lang="ts">
import { ref } from 'vue';
import { Dropdown } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const action = ref('未选择');
const items = [
  { key: 'edit', label: '编辑项目' },
  { key: 'copy', label: '复制链接' },
  { key: 'archive', label: '归档项目', disabled: true },
  { key: 'delete', label: '删除项目', danger: true, divided: true },
];
</script>
<template>
  <Dropdown :items="items" label="项目操作" @select="(item) => (action = item.label)" />
  <p role="status">当前操作：{{ action }}</p>
</template>
