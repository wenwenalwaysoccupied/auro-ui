<script setup lang="ts">
import { ref } from 'vue';
import { Input, Space } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const password = ref('');
const email = ref('');
</script>
<template>
  <Space direction="vertical" align="stretch" style="max-width: 380px">
    <Input v-model="password" type="password" label="密码输入" autocomplete="new-password" />
    <Input
      v-model="email"
      type="email"
      label="联系邮箱"
      placeholder="hello@example.com"
      autocomplete="email"
    />
  </Space>
</template>
