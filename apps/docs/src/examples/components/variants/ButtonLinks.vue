<script setup lang="ts">
import { Button, Space } from '@aurorz/ui';
import '@aurorz/ui/style.css';
</script>
<template>
  <Space>
    <Button type="link" href="https://github.com/wenwenalwaysoccupied/auro-ui" target="_blank">
      打开 GitHub
    </Button>
    <Button href="https://github.com/wenwenalwaysoccupied/auro-ui" disabled>禁用链接</Button>
    <Button href="https://github.com/wenwenalwaysoccupied/auro-ui" loading>加载中的链接</Button>
  </Space>
</template>
