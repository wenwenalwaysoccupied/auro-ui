<script setup lang="ts">
import { ref } from 'vue';
import { Button, Icon, Space } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const action = ref('等待操作');
</script>
<template>
  <Space>
    <Button variant="primary" @click="action = '已新增'">
      <template #icon><Icon name="plus" /></template>新增
    </Button>
    <Button @click="action = '开始搜索'">
      <template #icon><Icon name="search" /></template>搜索
    </Button>
    <Button variant="ghost" aria-label="关闭示例" @click="action = '已关闭'">
      <Icon name="close" :size="20" />
    </Button>
  </Space>
  <p role="status">{{ action }}</p>
</template>
