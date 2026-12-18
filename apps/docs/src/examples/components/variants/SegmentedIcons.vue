<script setup lang="ts">
import { ref } from 'vue';
import { Segmented } from '@aurorz/ui';
import '@aurorz/ui/style.css';

const view = ref('list');
const options = [
  { value: 'list', label: '列表', icon: 'list' },
  { value: 'grid', label: '卡片', icon: 'grid' },
];
</script>

<template>
  <Segmented v-model="view" :options="options" label="展示方式" />
</template>
