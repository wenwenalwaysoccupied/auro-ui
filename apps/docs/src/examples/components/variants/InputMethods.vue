<script setup lang="ts">
import { ref } from 'vue';
import { Input, Button, Space, type InputInstance } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const input = ref<InputInstance>();
const value = ref('选中这段文本');
const event = ref('等待操作');
</script>
<template>
  <div style="max-width: 380px">
    <Input
      ref="input"
      v-model="value"
      label="事件与实例方法"
      clearable
      @focus="event = '获得焦点'"
      @blur="event = '失去焦点'"
      @clear="event = '已清空'"
    />
    <Space style="margin-top: 16px">
      <Button @click="input?.focus()">聚焦输入框</Button>
      <Button @click="input?.select()">选中文本</Button>
    </Space>
    <p role="status">{{ event }}</p>
  </div>
</template>
