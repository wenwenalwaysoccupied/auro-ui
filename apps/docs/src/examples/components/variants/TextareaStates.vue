<script setup lang="ts">
import { Space, Textarea } from '@aurorz/ui';
import '@aurorz/ui/style.css';
</script>

<template>
  <Space direction="vertical" align="stretch" :gap="20">
    <Textarea label="禁用" model-value="暂时不能编辑" disabled />
    <Textarea label="只读" model-value="可以选中并复制这段内容" readonly />
    <Textarea label="审核意见" error="请填写审核意见" />
  </Space>
</template>
