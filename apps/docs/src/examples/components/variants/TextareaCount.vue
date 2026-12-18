<script setup lang="ts">
import { ref } from 'vue';
import { Textarea } from '@aurorz/ui';
import '@aurorz/ui/style.css';

const value = ref('');
</script>

<template>
  <Textarea v-model="value" label="反馈内容" :maxlength="200" show-count />
</template>
