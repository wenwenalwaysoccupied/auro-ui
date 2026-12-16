<script setup lang="ts">
import { ref } from 'vue';
import { Button, Modal, Input } from '@aurorz/ui';
const visible = ref(false);
const name = ref('Auro Workspace');
const saved = ref(false);
import '@aurorz/ui/style.css';
</script>
<template>
  <Button @click="visible = true">打开对话框 ↗</Button
  ><span v-if="saved" class="auro-demo-note" role="status"> 已保存：{{ name }}</span
  ><Modal
    v-model="visible"
    title="创建一个新的开始"
    @confirm="
      saved = true;
      visible = false;
    "
    ><p>给新工作空间取一个名字。你随时可以修改它。</p>
    <Input v-model="name" label="工作空间名称" placeholder="输入名称"
  /></Modal>
</template>
