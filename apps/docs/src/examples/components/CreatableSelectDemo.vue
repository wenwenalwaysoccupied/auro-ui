<script setup lang="ts">
import { ref } from 'vue';
import { CreatableSelect } from '@aurorz/ui';
import '@aurorz/ui/style.css';

const value = ref<string>();
const options = [
  { value: 'design', label: '设计' },
  { value: 'development', label: '开发' },
];
const create = (label: string) => ({ value: label, label });
</script>

<template>
  <CreatableSelect v-model="value" :options="options" :create="create" label="分类" clearable />
</template>
