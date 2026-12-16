<script setup lang="ts">
import { ref } from 'vue';
import { Login, type LoginValues } from '@aurorz/ui';
const submitted = ref('');
function submit(value: LoginValues) {
  submitted.value = `收到 ${value.username} 的登录请求`;
}
import '@aurorz/ui/style.css';
</script>
<template>
  <Login @submit="submit" />
  <p class="auro-demo-note" role="status">{{ submitted }}</p>
</template>
