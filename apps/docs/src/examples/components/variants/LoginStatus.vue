<script setup lang="ts">
import { ref, onUnmounted } from 'vue';
import { Login, type LoginValues } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const loading = ref(false);
const error = ref('');
const message = ref('');
let timer: ReturnType<typeof setTimeout> | undefined;
function submit(values: LoginValues) {
  loading.value = true;
  error.value = '';
  message.value = '';
  // 演示登录状态；实际身份验证请调用服务端接口。
  timer = setTimeout(() => {
    loading.value = false;
    if (values.username === 'auro' && values.password === 'demo') message.value = '登录成功';
    else error.value = '账号或密码不正确，请使用示例账号重试';
  }, 600);
}
onUnmounted(() => clearTimeout(timer));
</script>
<template>
  <Login
    title="登录演示"
    description="示例账号 auro，密码 demo"
    :loading="loading"
    :error="error"
    @submit="submit"
  >
    <template #footer
      ><p style="margin: 0; font-size: 14px">示例不会向服务器发送账号或密码。</p></template
    >
  </Login>
  <p role="status">{{ message }}</p>
</template>
