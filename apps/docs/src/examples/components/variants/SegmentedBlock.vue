<script setup lang="ts">
import { ref } from 'vue';
import { Segmented } from '@aurorz/ui';
import '@aurorz/ui/style.css';

const value = ref('概览');
</script>

<template>
  <Segmented v-model="value" :options="['概览', '明细', '趋势']" label="报表内容" block />
</template>
