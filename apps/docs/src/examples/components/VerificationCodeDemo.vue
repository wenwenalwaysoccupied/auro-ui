<script setup lang="ts">
import { ref } from 'vue';
import { VerificationCode } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const showLines = ref(true);
const showDots = ref(true);
</script>
<template>
  <div class="auro-verification-demo__controls">
    <label><input v-model="showLines" type="checkbox" />显示干扰线</label>
    <label><input v-model="showDots" type="checkbox" />显示干扰点</label>
  </div>
  <VerificationCode :show-lines="showLines" :show-dots="showDots" />
</template>

<style scoped>
.auro-verification-demo__controls {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  margin-bottom: 20px;
  color: #475467;
  font-size: 15px;
}
</style>
