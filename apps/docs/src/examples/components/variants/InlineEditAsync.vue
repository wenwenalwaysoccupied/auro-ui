<script setup lang="ts">
import { ref } from 'vue';
import { InlineEdit } from '@aurorz/ui';
import '@aurorz/ui/style.css';

const name = ref('每周销售报表');
async function saveName(value: string) {
  await new Promise((resolve) => setTimeout(resolve, 600));
  if (value === '已有报表') throw new Error('名称已存在，请换一个');
}
</script>

<template>
  <InlineEdit v-model="name" label="报表名称" :save="saveName" />
  <p>已保存：{{ name }}</p>
</template>
