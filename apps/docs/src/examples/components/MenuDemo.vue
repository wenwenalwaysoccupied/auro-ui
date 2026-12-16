<script setup lang="ts">
import { ref } from 'vue';
import { Menu, type MenuItem } from '@aurorz/ui';
const selected = ref('home');
const items: MenuItem[] = [
  { key: 'home', label: '概览' },
  {
    key: 'team',
    label: '团队',
    children: [
      { key: 'design', label: '设计' },
      { key: 'code', label: '研发' },
    ],
  },
];
import '@aurorz/ui/style.css';
</script>
<template>
  <div class="auro-side-menu-demo">
    <Menu v-model="selected" :items="items" />
    <p class="auro-demo-note" role="status">当前选择：{{ selected }}</p>
  </div>
</template>

<style scoped>
.auro-side-menu-demo {
  max-width: 260px;
}
</style>
