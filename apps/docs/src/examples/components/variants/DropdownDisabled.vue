<script setup lang="ts">
import { Dropdown, Space } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const items = [
  { key: 'edit', label: '编辑项目' },
  { key: 'copy', label: '复制链接' },
  { key: 'archive', label: '归档项目', disabled: true },
  { key: 'delete', label: '删除项目', danger: true, divided: true },
];
</script>
<template>
  <Space
    ><Dropdown :items="items" disabled label="禁用菜单" /><Dropdown :items="[]" label="空菜单"
  /></Space>
</template>
