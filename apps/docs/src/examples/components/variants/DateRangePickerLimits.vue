<script setup lang="ts">
import { ref } from 'vue';
import { DateRangePicker, type DateRange } from '@aurorz/ui';
import '@aurorz/ui/style.css';

const range = ref<DateRange>();
</script>

<template>
  <DateRangePicker v-model="range" label="归档日期" min="2026-01-01" max="2026-12-31" />
</template>
