<script setup lang="ts">
import { InlineEdit, Space } from '@aurorz/ui';
import '@aurorz/ui/style.css';
</script>

<template>
  <Space direction="vertical" align="stretch">
    <InlineEdit model-value="禁用内容" label="名称" disabled />
    <InlineEdit model-value="只读内容" label="名称" readonly />
  </Space>
</template>
