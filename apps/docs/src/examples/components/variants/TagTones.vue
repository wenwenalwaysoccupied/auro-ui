<script setup lang="ts">
import { Space, Tag } from '@aurorz/ui';
import '@aurorz/ui/style.css';
</script>
<template>
  <Space :gap="12"
    ><Tag tone="neutral">默认标签</Tag><Tag tone="success">已完成</Tag
    ><Tag tone="warning">待处理</Tag><Tag tone="danger">已失败</Tag></Space
  >
</template>
