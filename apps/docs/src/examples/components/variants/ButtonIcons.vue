<script setup lang="ts">
import { Button, Icon, Space } from '@aurorz/ui';
import '@aurorz/ui/style.css';
</script>
<template>
  <Space>
    <Button type="primary">
      <template #icon><Icon name="plus" /></template>新增
    </Button>
    <Button>
      <template #icon><Icon name="search" /></template>搜索
    </Button>
    <Button type="text" aria-label="关闭示例">
      <Icon name="close" :size="20" />
    </Button>
  </Space>
</template>
