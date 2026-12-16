<script setup lang="ts">
import { ref } from 'vue';
import { Menu, Button, Space } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const selected = ref('overview');
const expanded = ref<string[]>([]);
const items = [
  { key: 'overview', label: '概览' },
  {
    key: 'settings',
    label: '设置',
    children: [
      { key: 'profile', label: '个人信息' },
      { key: 'security', label: '安全设置' },
    ],
  },
];
</script>
<template>
  <Space style="margin-bottom: 16px">
    <Button @click="expanded = ['settings']">展开设置</Button
    ><Button @click="expanded = []">全部收起</Button>
  </Space>
  <Menu
    v-model="selected"
    v-model:expanded-keys="expanded"
    :items="items"
    label="受控展开导航"
    style="max-width: 260px"
  />
  <p role="status">展开项：{{ expanded.join(', ') || '无' }}；选中：{{ selected }}</p>
</template>
