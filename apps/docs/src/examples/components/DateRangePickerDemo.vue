<script setup lang="ts">
import { ref } from 'vue';
import { DateRangePicker, type DateRange } from '@aurorz/ui';
import '@aurorz/ui/style.css';

const range = ref<DateRange>();
</script>

<template>
  <DateRangePicker v-model="range" label="查询日期" clearable />
</template>
