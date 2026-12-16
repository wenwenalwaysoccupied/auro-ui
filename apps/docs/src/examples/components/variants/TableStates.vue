<script setup lang="ts">
import { ref } from 'vue';
import { Table, Button, type TableColumn } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const loading = ref(false);
const columns: TableColumn[] = [
  { key: 'name', title: '名称' },
  { key: 'owner', title: '负责人' },
];
</script>
<template>
  <Button style="margin-bottom: 16px" @click="loading = !loading">{{
    loading ? '结束加载' : '展示加载状态'
  }}</Button>
  <Table
    :columns="columns"
    :data="[]"
    :loading="loading"
    empty-text="还没有项目，先创建一个吧"
    caption="加载与空状态"
  />
</template>
