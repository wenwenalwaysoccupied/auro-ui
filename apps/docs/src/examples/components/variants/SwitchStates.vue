<script setup lang="ts">
import { ref, onUnmounted } from 'vue';
import { Switch, Space, Button } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const value = ref(false);
const loading = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;
function save() {
  if (loading.value) return;
  loading.value = true;
  timer = setTimeout(() => {
    loading.value = false;
    value.value = !value.value;
  }, 700);
}
onUnmounted(() => clearTimeout(timer));
</script>
<template>
  <Space :gap="24"
    ><Switch label="禁用关闭" disabled /><Switch
      label="禁用开启"
      :model-value="true"
      disabled
    /><Switch
      :model-value="value"
      :loading="loading"
      label="异步设置"
      @update:model-value="save"
    /><Button :loading="loading" @click="save">模拟异步切换</Button></Space
  >
  <p>加载状态禁止切换，完成后由调用方更新值。</p>
</template>
