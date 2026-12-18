<script setup lang="ts">
import { DateRangePicker, Space, type DateRange } from '@aurorz/ui';
import '@aurorz/ui/style.css';

const range: DateRange = ['2026-12-01', '2026-12-19'];
</script>

<template>
  <Space direction="vertical" align="stretch">
    <DateRangePicker :model-value="range" label="只读日期" readonly />
    <DateRangePicker :model-value="range" label="禁用日期" disabled />
  </Space>
</template>
