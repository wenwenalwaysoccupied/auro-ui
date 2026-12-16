<script setup lang="ts">
import { Input, Space } from '@aurorz/ui';
import '@aurorz/ui/style.css';
</script>
<template>
  <Space direction="vertical" align="stretch" style="max-width: 380px">
    <Input model-value="不可编辑的内容" label="禁用输入框" disabled />
    <Input model-value="AURO-2026" label="只读编号" readonly />
    <Input model-value="invalid-email" label="邮箱地址" error="请输入有效的邮箱地址" />
  </Space>
</template>
