<script setup lang="ts">
import { ref } from 'vue';
import { Textarea } from '@aurorz/ui';
import '@aurorz/ui/style.css';

const value = ref('');
</script>

<template>
  <Textarea v-model="value" label="备注" placeholder="请输入备注" />
</template>
