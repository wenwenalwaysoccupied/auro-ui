<script setup lang="ts">
import { ref } from 'vue';
import { RadioGroup, Switch, Space, type ChoiceValue } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const value = ref<ChoiceValue>(1);
const disabled = ref(false);
const options = [
  { value: 1, label: '个人版 · 免费使用' },
  { value: 2, label: '团队版 · 协作开发' },
  { value: 3, label: '企业版 · 暂未开放', disabled: true },
];
</script>
<template>
  <Space style="margin-bottom: 20px"
    ><Switch v-model="disabled" label="禁用单选组" /><span>禁用整组</span></Space
  >
  <RadioGroup
    v-model="value"
    :options="options"
    :disabled="disabled"
    direction="vertical"
    label="选择版本"
  />
  <p role="status">当前选择：{{ options.find((option) => option.value === value)?.label }}</p>
</template>
