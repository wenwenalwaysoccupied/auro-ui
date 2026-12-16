<script setup lang="ts">
import { ref } from 'vue';
import { Select, type SelectValue } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const value = ref<SelectValue>(['vue']);
const options = [
  { value: 'vue', label: 'Vue' },
  { value: 'react', label: 'React' },
  { value: 'angular', label: 'Angular', disabled: true },
  { value: 'svelte', label: 'Svelte' },
];
</script>
<template>
  <Select
    v-model="value"
    :options="options"
    multiple
    searchable
    clearable
    label="选择技术栈"
    placeholder="可选择多个框架"
  />
  <p role="status">已选：{{ Array.isArray(value) ? value.join(', ') : '无' }}</p>
</template>
