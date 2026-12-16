<script setup lang="ts">
import { Button, Space } from '@aurorz/ui';
import '@aurorz/ui/style.css';
</script>
<template>
  <Space :gap="12">
    <Button variant="primary">主要按钮</Button>
    <Button variant="secondary">次要按钮</Button>
    <Button variant="ghost">文字按钮</Button>
    <Button variant="danger">危险操作</Button>
  </Space>
</template>
