<script setup lang="ts">
import { ref } from 'vue';
import { Radio, Space, type ChoiceValue } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const value = ref<ChoiceValue>('monthly');
</script>
<template>
  <Space
    ><Radio v-model="value" value="monthly" name="billing">按月付费</Radio
    ><Radio v-model="value" value="yearly" name="billing">按年付费</Radio
    ><Radio v-model="value" value="trial" name="billing" disabled>试用结束</Radio></Space
  >
  <p role="status">当前计费方式：{{ value }}</p>
</template>
