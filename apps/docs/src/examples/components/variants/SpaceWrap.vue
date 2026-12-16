<script setup lang="ts">
import { ref } from 'vue';
import { Space, Button } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const gap = ref(16);
</script>
<template>
  <label>间距：{{ gap }} px <input v-model.number="gap" type="range" min="4" max="32" /></label>
  <Space :gap="gap" wrap style="max-width: 360px; margin-top: 20px">
    <Button v-for="i in 6" :key="i">操作 {{ i }}</Button>
  </Space>
</template>
