<script setup lang="ts">
import { ref } from 'vue';
import { CheckboxGroup, type ChoiceValue } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const value = ref<ChoiceValue[]>(['vue']);
const options = [
  { value: 'vue', label: 'Vue' },
  { value: 'react', label: 'React' },
  { value: 'angular', label: 'Angular', disabled: true },
  { value: 'svelte', label: 'Svelte' },
];
</script>
<template>
  <CheckboxGroup v-model="value" :options="options" label="使用过的框架" />
  <p role="status">当前选择：{{ value.join(', ') || '无' }}</p>
</template>
