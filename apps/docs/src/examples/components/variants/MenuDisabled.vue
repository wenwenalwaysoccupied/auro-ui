<script setup lang="ts">
import { ref } from 'vue';
import { Menu, Icon } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const selected = ref('home');
const items = [
  { key: 'home', label: '工作台' },
  { key: 'reports', label: '报表' },
  { key: 'locked', label: '暂未开放', disabled: true },
];
</script>
<template>
  <Menu v-model="selected" :items="items" label="自定义菜单内容" style="max-width: 260px">
    <template #item="{ item }"
      ><span style="display: inline-flex; align-items: center; gap: 10px"
        ><Icon :name="item.key === 'home' ? 'grid' : 'code'" />{{ item.label }}</span
      ></template
    >
  </Menu>
</template>
