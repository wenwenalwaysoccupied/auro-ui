<script setup lang="ts">
import { ref } from 'vue';
import { DateRangePicker, type DateRange } from '@aurorz/ui';
import '@aurorz/ui/style.css';

const range = ref<DateRange>();
</script>

<template>
  <DateRangePicker v-model="range" label="报表范围" :presets="['last7', 'thisMonth']" />
</template>
