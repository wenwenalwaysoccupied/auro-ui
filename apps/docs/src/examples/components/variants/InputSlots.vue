<script setup lang="ts">
import { ref } from 'vue';
import { Icon, Input, Space } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const keyword = ref('');
const domain = ref('auro');
</script>
<template>
  <Space direction="vertical" align="stretch" style="max-width: 380px">
    <Input v-model="keyword" label="搜索项目" placeholder="输入关键词" clearable>
      <template #prefix><Icon name="search" :size="18" style="margin-left: 12px" /></template>
    </Input>
    <Input v-model="domain" label="站点地址">
      <template #prefix><span style="padding-left: 12px">https://</span></template>
      <template #suffix><span style="padding-right: 12px">.com</span></template>
    </Input>
  </Space>
</template>
