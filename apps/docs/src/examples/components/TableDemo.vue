<script setup lang="ts">
import { Table, type TableColumn } from '@aurorz/ui';
const columns: TableColumn[] = [
  { key: 'name', title: '名称', sortable: true },
  { key: 'language', title: '语言' },
];
const rows = [
  { id: 1, name: 'Auro UI', language: 'Vue 3' },
  { id: 2, name: 'Auro Utils', language: 'TypeScript' },
];
import '@aurorz/ui/style.css';
</script>
<template><Table :columns="columns" :data="rows" caption="Auro 软件包" /></template>
