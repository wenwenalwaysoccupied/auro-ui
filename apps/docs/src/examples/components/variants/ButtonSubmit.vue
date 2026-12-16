<script setup lang="ts">
import { ref } from 'vue';
import { Button, Input, Space } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const name = ref('');
const submitted = ref('');
</script>
<template>
  <form
    @submit.prevent="submitted = name.trim() ? '已提交：' + name : '请输入名称'"
    @reset="
      name = '';
      submitted = '';
    "
  >
    <Input v-model="name" label="表单名称" placeholder="输入名称后按 Enter 或点击提交" />
    <Space style="margin-top: 16px">
      <Button type="submit" variant="primary">提交表单</Button>
      <Button type="reset">重置表单</Button>
    </Space>
    <p role="status">{{ submitted || '等待提交' }}</p>
  </form>
</template>
