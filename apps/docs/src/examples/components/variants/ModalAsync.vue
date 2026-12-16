<script setup lang="ts">
import { ref, onUnmounted } from 'vue';
import { Button, Modal } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const visible = ref(false);
const loading = ref(false);
const saved = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;
function save() {
  loading.value = true;
  timer = setTimeout(() => {
    loading.value = false;
    visible.value = false;
    saved.value = true;
  }, 800);
}
function close() {
  clearTimeout(timer);
  loading.value = false;
}
onUnmounted(() => clearTimeout(timer));
</script>
<template>
  <Button
    @click="
      visible = true;
      saved = false;
    "
    >打开异步确认弹窗</Button
  >
  <span v-if="saved" role="status"> 已提交</span>
  <Modal
    v-model="visible"
    title="确认提交"
    :confirm-loading="loading"
    :close-on-mask="false"
    confirm-text="提交"
    @confirm="save"
    @close="close"
    ><p>点击提交体验异步确认，加载期间不能重复提交。</p></Modal
  >
</template>
