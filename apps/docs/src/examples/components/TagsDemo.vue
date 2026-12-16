<script setup lang="ts">
import { ref } from 'vue';
import { Tag, Space, Button } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const tags = ref(['Vue', 'TypeScript', 'Auro UI']);
function remove(tag: string) {
  tags.value = tags.value.filter((item) => item !== tag);
}
</script>
<template>
  <Space>
    <Tag v-for="tag in tags" :key="tag" closable @close="remove(tag)">{{ tag }}</Tag>
    <Button size="small" variant="ghost" @click="tags = ['Vue', 'TypeScript', 'Auro UI']"
      >重置标签</Button
    >
  </Space>
  <p role="status">还剩 {{ tags.length }} 个标签</p>
</template>
