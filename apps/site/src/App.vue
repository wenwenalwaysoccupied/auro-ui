<script setup lang="ts">
import { ref } from 'vue';
import { Button } from '@aurorz/ui/button';
import { Dropdown } from '@aurorz/ui/dropdown';
import '@aurorz/ui/button/style.css';
import '@aurorz/ui/dropdown/style.css';

const count = ref(0);
const action = ref('未选择');
const items = [
  { key: 'edit', label: '编辑' },
  { key: 'copy', label: '复制' },
  { key: 'delete', label: '删除', danger: true },
];
</script>

<template>
  <Button type="primary" @click="count++">点击 {{ count }} 次</Button>
  <Dropdown :items="items" label="下拉菜单" @select="(item) => (action = item.label)" />
  <p role="status">当前操作：{{ action }}</p>
</template>
