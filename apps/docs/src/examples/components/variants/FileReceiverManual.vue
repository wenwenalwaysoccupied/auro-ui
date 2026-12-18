<script setup lang="ts">
import { FileReceiver, type FileUpload } from '@aurorz/ui';
import '@aurorz/ui/style.css';

const upload: FileUpload = async (file, { signal }) => {
  const body = new FormData();
  body.append('file', file);
  const response = await fetch('/api/files', { method: 'POST', body, signal });
  if (!response.ok) throw new Error('上传失败，请重试');
  return response.json();
};
</script>

<template>
  <FileReceiver label="确认后上传" :upload="upload" :auto-upload="false" />
</template>
