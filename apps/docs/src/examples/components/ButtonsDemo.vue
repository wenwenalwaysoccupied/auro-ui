<script setup lang="ts">
import { ref } from 'vue';
import { Button } from '@aurorz/ui';
const count = ref(0);
import '@aurorz/ui/style.css';
</script>
<template>
  <Button variant="primary" @click="count++">创建项目</Button>
  <p class="auro-demo-note" role="status">已触发 {{ count }} 次操作</p>
</template>
