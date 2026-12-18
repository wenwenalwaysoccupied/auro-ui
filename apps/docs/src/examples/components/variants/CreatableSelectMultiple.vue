<script setup lang="ts">
import { ref } from 'vue';
import { CreatableSelect } from '@aurorz/ui';
import '@aurorz/ui/style.css';

const values = ref<string[]>([]);
const options = [
  { value: 'urgent', label: '紧急' },
  { value: 'follow-up', label: '待跟进' },
];
const create = (label: string) => ({ value: label, label });
</script>

<template>
  <CreatableSelect
    v-model="values"
    :options="options"
    :create="create"
    label="标签"
    multiple
    clearable
  />
</template>
