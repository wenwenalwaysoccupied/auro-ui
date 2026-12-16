<script setup lang="ts">
import { ref } from 'vue';
import { HeaderMenu } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const active = ref('home');
const items = [
  { key: 'home', label: '首页' },
  { key: 'products', label: '产品' },
  { key: 'disabled', label: '未开放', disabled: true },
];
</script>
<template>
  <HeaderMenu v-model="active" :items="items" label="基础顶部导航" />
  <p role="status">当前导航：{{ active }}</p>
</template>
