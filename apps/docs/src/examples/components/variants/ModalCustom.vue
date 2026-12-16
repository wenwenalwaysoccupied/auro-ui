<script setup lang="ts">
import { ref } from 'vue';
import { Modal, Button, Icon } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const visible = ref(false);
</script>
<template>
  <Button @click="visible = true">打开自定义弹窗</Button>
  <Modal v-model="visible" :width="600">
    <template #title
      ><span style="display: inline-flex; align-items: center; gap: 8px"
        ><Icon name="code" />使用说明</span
      ></template
    >
    <p>使用 title 和 footer 插槽替换默认标题与操作区。</p>
    <template #footer="{ close }"
      ><Button variant="primary" @click="close">我知道了</Button></template
    >
  </Modal>
</template>
