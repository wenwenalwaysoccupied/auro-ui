<script setup lang="ts">
import { Space, Button } from '@aurorz/ui';
import '@aurorz/ui/style.css';
</script>
<template>
  <Space direction="vertical" :gap="20" align="flex-start">
    <Button type="primary">第一项</Button><Button>第二项</Button><Button type="text">第三项</Button>
  </Space>
</template>
