<script setup lang="ts">
import { ref } from 'vue';
import { Transfer, type TransferItem, type ChoiceValue } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const selected = ref<ChoiceValue[]>([4]);
const message = ref('等待移动');
const data: TransferItem[] = [
  { key: 1, label: 'Button 按钮' },
  { key: 2, label: 'Input 输入框' },
  { key: 3, label: 'Select 选择器' },
  { key: 4, label: 'Tree 树形控件' },
  { key: 5, label: '内部组件', disabled: true },
  { key: 6, label: 'Alert 提示' },
];
function change(_keys: ChoiceValue[], direction: 'left' | 'right', moved: ChoiceValue[]) {
  message.value = (direction === 'right' ? '移入' : '移回') + ' ' + moved.length + ' 项';
}
</script>
<template>
  <Transfer
    v-model="selected"
    :data="data"
    filterable
    :titles="['可用组件', '项目组件']"
    @change="change"
  />
  <p role="status">{{ message }}；全选只影响当前搜索结果，移动会包含该侧所有已勾选项。</p>
</template>
