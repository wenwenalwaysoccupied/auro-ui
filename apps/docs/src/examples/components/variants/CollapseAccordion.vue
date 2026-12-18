<script setup lang="ts">
import { ref } from 'vue';
import { Collapse } from '@aurorz/ui';
import '@aurorz/ui/style.css';

const expanded = ref(['account']);
const items = [
  { key: 'account', title: '账号设置', content: '修改账号名称和联系方式。' },
  { key: 'notifications', title: '通知设置', content: '选择需要接收的消息类型。' },
  { key: 'security', title: '安全设置', content: '当前账号没有修改权限。', disabled: true },
];
</script>

<template>
  <Collapse v-model="expanded" :items="items" accordion />
</template>
