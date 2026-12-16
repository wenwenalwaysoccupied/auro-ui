<script setup lang="ts">
import { Select, Space } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const options = [
  { value: 'vue', label: 'Vue' },
  { value: 'react', label: 'React' },
  { value: 'angular', label: 'Angular', disabled: true },
  { value: 'svelte', label: 'Svelte' },
];
</script>
<template>
  <Space :gap="24" align="flex-start"
    ><Select model-value="vue" :options="options" label="禁用选择" disabled clearable /><Select
      :options="options"
      label="必选框架"
      error="请选择一个框架" /><Select :options="[]" label="空列表" empty-text="还没有可选框架"
  /></Space>
</template>
