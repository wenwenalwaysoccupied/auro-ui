<script setup lang="ts">
import { ref } from 'vue';
import { Button, Space } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const count = ref(0);
</script>
<template>
  <Space>
    <Button variant="primary" disabled @click="count++">主要按钮</Button>
    <Button disabled @click="count++">次要按钮</Button>
    <Button variant="ghost" disabled @click="count++">文字按钮</Button>
    <Button variant="danger" disabled @click="count++">危险操作</Button>
  </Space>
  <p role="status">已触发 {{ count }} 次；禁用按钮不会触发点击。</p>
</template>
