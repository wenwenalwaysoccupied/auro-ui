<script setup lang="ts">
import { Scrollbar } from '@aurorz/ui';
import '@aurorz/ui/style.css';
</script>
<template>
  <Scrollbar height="30vh" label="自适应高度内容">
    <p
      v-for="index in 20"
      :key="index"
      style="padding: 12px; margin: 0; border-bottom: 1px solid #eaecf0"
    >
      第 {{ index }} 行：容器高度最多为视口的 30%，内容超出时滚动。
    </p>
  </Scrollbar>
</template>
