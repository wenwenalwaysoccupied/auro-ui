<script setup lang="ts">
import { ref } from 'vue';
import { Segmented } from '@aurorz/ui';
import '@aurorz/ui/style.css';

const value = ref('周');
</script>

<template>
  <Segmented v-model="value" :options="['日', '周', '月']" label="统计范围" />
</template>
