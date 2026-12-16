<script setup lang="ts">
import { Button, Space } from '@aurorz/ui';
import '@aurorz/ui/style.css';
</script>
<template>
  <Space :gap="16" align="center">
    <Button variant="primary" size="small">小按钮</Button>
    <Button variant="primary" size="medium">默认按钮</Button>
    <Button variant="primary" size="large">大按钮</Button>
  </Space>
</template>
