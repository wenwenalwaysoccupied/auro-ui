<script setup lang="ts">
import { Scrollbar } from '@aurorz/ui';
import '@aurorz/ui/style.css';
</script>
<template>
  <Scrollbar :height="180" label="示例列表">
    <p v-for="i in 12" :key="i" class="auro-scroll-demo-row">{{ i }} · 滚动查看更多内容</p>
  </Scrollbar>
</template>

<style scoped>
.auro-scroll-demo-row {
  padding: 12px;
  margin: 0;
  border-bottom: 1px solid var(--au-color-border);
}
</style>
