<script setup lang="ts">
import { Button, Icon, Space } from '@aurorz/ui';
import '@aurorz/ui/style.css';
</script>
<template>
  <Space>
    <Button>默认形状</Button>
    <Button type="primary" shape="round">圆角按钮</Button>
    <Button type="primary" shape="circle" aria-label="搜索">
      <template #icon><Icon name="search" /></template>
    </Button>
  </Space>
  <Button type="primary" block style="margin-top: 16px">占满父容器</Button>
</template>
