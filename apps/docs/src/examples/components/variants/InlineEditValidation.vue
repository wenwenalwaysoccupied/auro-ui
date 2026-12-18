<script setup lang="ts">
import { ref } from 'vue';
import { InlineEdit } from '@aurorz/ui';
import '@aurorz/ui/style.css';

const name = ref('客户服务工作台');
const validate = (value: string) => !!value || '请输入项目名称';
</script>

<template>
  <InlineEdit v-model="name" label="项目名称" :validator="validate" />
</template>
