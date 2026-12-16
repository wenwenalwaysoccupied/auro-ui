<script setup lang="ts">
import { ref } from 'vue';
import { Select, type SelectValue } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const value = ref<SelectValue>();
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
    label="前端框架"
    placeholder="选择一个框架"
    clearable
  />
  <p role="status">当前值：{{ value ?? '未选择' }}</p>
</template>
