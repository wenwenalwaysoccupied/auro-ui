<script setup lang="ts">
import { ref } from 'vue';
import { UndoAction } from '@aurorz/ui';
import '@aurorz/ui/style.css';

const visible = ref(true);
const remove = () => {
  visible.value = false;
};
</script>

<template>
  <UndoAction v-if="visible" label="移除附件" message="5 秒后移除附件" :action="remove" />
  <span v-else>附件已移除</span>
</template>
