<script setup lang="ts">
import { ref } from 'vue';
import { Collapse } from '@aurorz/ui';
import '@aurorz/ui/style.css';

const expanded = ref(['delivery']);
const items = [
  { key: 'delivery', title: '配送说明', content: '订单发货后，可在订单详情中查看物流进度。' },
  { key: 'returns', title: '退货说明', content: '请在订单详情中提交退货申请。' },
];
</script>

<template>
  <Collapse v-model="expanded" :items="items" />
</template>
