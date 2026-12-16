<script setup lang="ts">
import { ref } from 'vue';
import { Transfer, Switch, Space, type TransferItem, type ChoiceValue } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const selected = ref<ChoiceValue[]>([2, 5]);
const disabled = ref(true);
const data: TransferItem[] = [
  { key: 1, label: 'Button 按钮' },
  { key: 2, label: 'Input 输入框' },
  { key: 3, label: 'Select 选择器' },
  { key: 4, label: 'Tree 树形控件' },
  { key: 5, label: '内部组件', disabled: true },
  { key: 6, label: 'Alert 提示' },
];
</script>
<template>
  <Space style="margin-bottom: 20px"
    ><Switch v-model="disabled" label="禁用穿梭框" /><span>禁用整个穿梭框</span></Space
  ><Transfer v-model="selected" :data="data" :disabled="disabled" filterable />
</template>
