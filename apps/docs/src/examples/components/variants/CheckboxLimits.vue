<script setup lang="ts">
import { ref } from 'vue';
import { Checkbox, CheckboxGroup, type ChoiceValue } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const value = ref<ChoiceValue[]>(['vue']);
const accepted = ref(false);
const options = [
  { value: 'vue', label: 'Vue' },
  { value: 'react', label: 'React' },
  { value: 'angular', label: 'Angular', disabled: true },
  { value: 'svelte', label: 'Svelte' },
];
</script>
<template>
  <p>最多选择两个框架，已选项仍可取消。</p>
  <CheckboxGroup v-model="value" :options="options" :max="2" label="最多两个框架" />
  <div style="margin-top: 24px">
    <Checkbox v-model="accepted">我已阅读使用说明</Checkbox
    ><Checkbox style="margin-left: 20px" disabled>不可用选项</Checkbox>
  </div>
  <p role="status">{{ accepted ? '已同意' : '未同意' }}</p>
</template>
