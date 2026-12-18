<script setup lang="ts">
import { Button, Space } from '@aurorz/ui';
import '@aurorz/ui/style.css';
</script>
<template>
  <Space :gap="12">
    <Button type="primary">主要按钮</Button>
    <Button type="default">默认按钮</Button>
    <Button type="dashed">虚线按钮</Button>
    <Button type="link">链接按钮</Button>
    <Button type="text">文字按钮</Button>
  </Space>
  <div style="margin-top: 16px; padding: 16px; background: #344054; border-radius: 8px">
    <Button type="ghost">幽灵按钮</Button>
  </div>
</template>
