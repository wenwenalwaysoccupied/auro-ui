<script setup lang="ts">
import { ref, onUnmounted } from 'vue';
import { Button, Space } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const loading = ref(false);
const saved = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;
function save() {
  loading.value = true;
  saved.value = false;
  // 用本地延时模拟请求，加载期间不能重复点击。
  timer = setTimeout(() => {
    loading.value = false;
    saved.value = true;
  }, 800);
}
onUnmounted(() => clearTimeout(timer));
</script>
<template>
  <Space>
    <Button variant="primary" :loading="loading" @click="save">{{
      loading ? '保存中' : '保存修改'
    }}</Button>
    <Button loading>加载状态</Button>
    <span role="status">{{ saved ? '保存成功' : '点击保存，体验加载状态' }}</span>
  </Space>
</template>
