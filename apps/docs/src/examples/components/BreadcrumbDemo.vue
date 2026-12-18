<script setup lang="ts">
import { Breadcrumb } from '@aurorz/ui';
import '@aurorz/ui/style.css';

const items = [
  { key: 'home', label: '首页', href: '#/' },
  { key: 'components', label: '组件', href: '#/components/button' },
  { key: 'current', label: '面包屑' },
];
</script>

<template>
  <Breadcrumb :items="items" />
</template>
