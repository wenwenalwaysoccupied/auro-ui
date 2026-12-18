<script setup lang="ts">
import { ref } from 'vue';
import { Segmented, Space } from '@aurorz/ui';
import '@aurorz/ui/style.css';

const value = ref('周');
const options = ['日', '周', '月'];
</script>

<template>
  <Space direction="vertical" align="start">
    <Segmented v-model="value" :options="options" size="small" label="小尺寸" />
    <Segmented v-model="value" :options="options" label="默认尺寸" />
    <Segmented v-model="value" :options="options" size="large" label="大尺寸" />
  </Space>
</template>
