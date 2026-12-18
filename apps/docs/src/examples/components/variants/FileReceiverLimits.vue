<script setup lang="ts">
import { FileReceiver } from '@aurorz/ui';
import '@aurorz/ui/style.css';
</script>

<template>
  <FileReceiver label="添加图片" accept="image/*" :max-files="3" :max-size="2 * 1024 * 1024" />
</template>
