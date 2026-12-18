<script setup lang="ts">
import { ref } from 'vue';
import { Textarea } from '@aurorz/ui';
import '@aurorz/ui/style.css';

const value = ref('');
</script>

<template>
  <Textarea
    v-model="value"
    label="问题描述"
    placeholder="输入或粘贴多行内容"
    :autosize="{ minRows: 2, maxRows: 6 }"
  />
</template>
