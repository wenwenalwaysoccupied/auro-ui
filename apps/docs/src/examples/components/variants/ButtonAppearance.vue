<script setup lang="ts">
import { Button, Space } from '@aurorz/ui';
import '@aurorz/ui/style.css';
</script>
<template>
  <Space>
    <Button type="primary" danger>危险操作</Button>
    <Button danger>删除</Button>
    <Button type="dashed" danger>危险虚线</Button>
    <Button type="link" danger>危险链接</Button>
    <Button type="text" danger>危险文字</Button>
  </Space>
  <Space style="margin-top: 16px; padding: 16px; background: #344054; border-radius: 8px">
    <Button ghost>幽灵按钮</Button>
    <Button type="primary" ghost>主要幽灵</Button>
    <Button danger ghost>危险幽灵</Button>
  </Space>
</template>
