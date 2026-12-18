<script setup lang="ts">
import { ref } from 'vue';
import { CreatableSelect } from '@aurorz/ui';
import '@aurorz/ui/style.css';

const value = ref<string>();
async function create(label: string) {
  await new Promise((resolve) => setTimeout(resolve, 600));
  if (label === '重复名称') throw new Error('名称已被使用，请换一个');
  return { value: label, label };
}
</script>

<template>
  <CreatableSelect v-model="value" :create="create" label="新建项目分类" />
</template>
