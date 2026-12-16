<script setup lang="ts">
import { Alert, Space } from '@aurorz/ui';
import '@aurorz/ui/style.css';
</script>
<template>
  <Space direction="vertical" align="stretch" :gap="16"
    ><Alert type="info" title="提示信息" description="你可以在设置中修改工作空间名称。" /><Alert
      type="success"
      title="保存成功"
      description="所有修改已保存，可以继续下一步。" /><Alert
      type="warning"
      title="请检查配置"
      description="部分必填信息尚未完成，请确认后提交。" /><Alert
      type="error"
      title="提交失败"
      description="网络连接中断，请稍后重试。"
  /></Space>
</template>
