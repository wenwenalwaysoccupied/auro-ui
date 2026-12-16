<script setup lang="ts">
import { ref } from 'vue';
import { Alert, Button } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const visible = ref(true);
</script>
<template>
  <Alert
    v-if="visible"
    type="success"
    title="操作已完成"
    description="点击关闭隐藏此提示。"
    closable
    @close="visible = false"
  /><Button v-else @click="visible = true">重新显示提示</Button>
</template>
