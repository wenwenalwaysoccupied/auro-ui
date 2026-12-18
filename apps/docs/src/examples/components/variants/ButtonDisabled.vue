<script setup lang="ts">
import { ref } from 'vue';
import { Button, Space } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const count = ref(0);
</script>
<template>
  <Space>
    <Button type="primary" disabled @click="count++">主要按钮</Button>
    <Button disabled @click="count++">次要按钮</Button>
    <Button type="text" disabled @click="count++">文字按钮</Button>
    <Button danger disabled @click="count++">危险操作</Button>
  </Space>
</template>
