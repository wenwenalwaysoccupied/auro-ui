<script setup lang="ts">
import { ref } from 'vue';
import { CopyButton } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const text = ref('AU202612180032');
</script>

<template>
  <p>订单号：{{ text }}</p>
  <CopyButton :text="text" label="复制订单号" />
</template>
