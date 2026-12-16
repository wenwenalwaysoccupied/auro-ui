<script setup lang="ts">
import { ref } from 'vue';
import { Switch, Space } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const enabled = ref(true);
</script>
<template>
  <Space
    ><Switch v-model="enabled" label="接收通知" checked-text="开" unchecked-text="关" /><span
      >接收通知</span
    ></Space
  >
  <p role="status">{{ enabled ? '通知已开启' : '通知已关闭' }}</p>
</template>
