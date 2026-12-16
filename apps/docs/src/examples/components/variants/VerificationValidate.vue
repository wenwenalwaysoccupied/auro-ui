<script setup lang="ts">
import { ref } from 'vue';
import { VerificationCode, Input, Button, Space } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const challenge = ref<{ refresh: () => void; validate: (value: string) => boolean }>();
const value = ref('');
const message = ref('');
function validate() {
  message.value = challenge.value?.validate(value.value) ? '匹配成功' : '验证码不匹配';
}
</script>
<template>
  <Space direction="vertical" align="flex-start">
    <VerificationCode
      ref="challenge"
      :length="6"
      @change="
        value = '';
        message = '';
      "
    />
    <Input v-model="value" label="输入演示验证码" placeholder="输入上方 6 位验证码" />
    <Space>
      <Button @click="validate">校验</Button>
      <Button variant="secondary" @click="challenge?.refresh()">刷新验证码</Button>
    </Space>
    <p v-if="message" role="status">{{ message }}</p>
  </Space>
</template>
