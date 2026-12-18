<script setup lang="ts">
import { ref } from 'vue';
import { Segmented } from '@aurorz/ui';
import '@aurorz/ui/style.css';

const value = ref('all');
const options = [
  { value: 'all', label: '全部' },
  { value: 'active', label: '进行中' },
  { value: 'archived', label: '已归档', disabled: true },
];
</script>

<template>
  <Segmented v-model="value" :options="options" label="项目状态" />
</template>
