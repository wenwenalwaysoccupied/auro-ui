<script setup lang="ts">
import { computed, ref } from 'vue';
import { Checkbox, CheckboxGroup, type ChoiceValue } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const value = ref<ChoiceValue[]>(['read']);
const options = [
  { value: 'read', label: '读取' },
  { value: 'write', label: '编辑' },
  { value: 'share', label: '分享' },
];
const all = computed(() => value.value.length === options.length);
const mixed = computed(() => value.value.length > 0 && !all.value);
function toggle(checked: boolean) {
  value.value = checked ? options.map((option) => option.value) : [];
}
</script>
<template>
  <Checkbox :model-value="all" :indeterminate="mixed" @update:model-value="toggle"
    >全选权限</Checkbox
  >
  <div style="margin-top: 16px">
    <CheckboxGroup v-model="value" :options="options" label="权限范围" />
  </div>
  <p role="status">已选 {{ value.length }} 项</p>
</template>
