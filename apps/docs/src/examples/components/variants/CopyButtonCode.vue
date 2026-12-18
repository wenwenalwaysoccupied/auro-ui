<script setup lang="ts">
import { CopyButton } from '@aurorz/ui';
import '@aurorz/ui/style.css';

const text = `AU-1001
AU-1002
AU-1003`;
</script>

<template>
  <pre>{{ text }}</pre>
  <CopyButton :text="text" label="复制清单" />
</template>
