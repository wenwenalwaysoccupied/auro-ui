<script setup lang="ts">
import { UndoAction, type UndoActionRun } from '@aurorz/ui';
import '@aurorz/ui/style.css';

const remove: UndoActionRun = async ({ signal }) => {
  const response = await fetch('/api/files/example', { method: 'DELETE', signal });
  if (!response.ok) throw new Error('删除失败，请重试');
};
</script>

<template>
  <UndoAction label="删除文件" message="3 秒后删除文件" :duration="3000" :action="remove" />
</template>
