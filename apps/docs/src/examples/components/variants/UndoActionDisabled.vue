<script setup lang="ts">
import { UndoAction } from '@aurorz/ui';
import '@aurorz/ui/style.css';

const remove = () => {};
</script>

<template>
  <UndoAction label="删除文件" :action="remove" disabled />
</template>
