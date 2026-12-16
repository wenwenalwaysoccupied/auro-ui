<script setup lang="ts">
import { ref } from 'vue';
import { Input } from '@aurorz/ui';
const name = ref('');
import '@aurorz/ui/style.css';
</script>
<template>
  <div class="auro-input-demo">
    <Input v-model="name" label="项目名称" placeholder="给你的项目取个名字" clearable />
  </div>
  <p class="auro-demo-note">当前输入：{{ name || '等待输入' }}</p>
</template>

<style scoped>
.auro-input-demo {
  max-width: 380px;
}
</style>
