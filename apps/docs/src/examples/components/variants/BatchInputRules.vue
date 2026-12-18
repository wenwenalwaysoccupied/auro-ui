<script setup lang="ts">
import { ref } from 'vue';
import { BatchInput, Switch, Space } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const phones = ref(['13800138000']);
const codes = ref(['AU-1001']);
const disabled = ref(false);
const readonly = ref(false);
const validateCode = (value: string): true | string =>
  /^AU-\d{4}$/.test(value) || '格式为 AU- 加 4 位数字';
</script>

<template>
  <div class="auro-batch-rules">
    <Space wrap :gap="16"
      ><Switch v-model="disabled" label="禁用批量输入" /><span>禁用</span
      ><Switch v-model="readonly" label="只读批量输入" /><span>只读</span></Space
    >
    <BatchInput
      v-model="phones"
      type="phone"
      label="手机号码"
      :max="3"
      :disabled="disabled"
      :readonly="readonly"
      placeholder="输入 11 位中国大陆手机号，最多 3 项"
    />
    <BatchInput
      v-model="codes"
      label="自定义编号"
      :validator="validateCode"
      :disabled="disabled"
      :readonly="readonly"
      placeholder="例如 AU-1002、AU-1003"
    />
  </div>
</template>

<style scoped>
.auro-batch-rules {
  display: grid;
  gap: 24px;
}
</style>
