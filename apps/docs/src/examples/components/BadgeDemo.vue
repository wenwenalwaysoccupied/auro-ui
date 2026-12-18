<script setup lang="ts">
import { ref } from 'vue';
import { Badge, Button, Space, Switch } from '@aurorz/ui';
import '@aurorz/ui/style.css';

const count = ref(8);
const dot = ref(false);
const hidden = ref(false);
const showZero = ref(false);
</script>

<template>
  <div class="auro-badge-demo">
    <Space wrap :gap="32">
      <Badge :value="count" :dot="dot" :hidden="hidden" :show-zero="showZero">
        <Button @click="count = 0">收件箱</Button>
      </Badge>
      <Badge :value="120"><Button>超过默认上限</Button></Badge>
      <Badge :value="12" :max="9"><Button>自定义上限 9</Button></Badge>
      <Badge dot label="设置有更新"><Button>设置</Button></Badge>
    </Space>
    <Space wrap :gap="12">
      <Button :disabled="count === 0" @click="count = Math.max(0, count - 1)">减少</Button>
      <Button @click="count++">增加</Button>
      <Button @click="count = 120">设为 120</Button>
      <Button @click="count = 0">清零</Button>
      <span>当前数量：{{ count }}，点击收件箱标记为已读</span>
    </Space>
    <Space wrap :gap="20">
      <Switch v-model="dot" label="小红点模式" /><span>小红点</span>
      <Switch v-model="showZero" label="显示零值" /><span>显示零值</span>
      <Switch v-model="hidden" label="隐藏徽标" /><span>隐藏徽标</span>
    </Space>
  </div>
</template>

<style scoped>
.auro-badge-demo {
  display: grid;
  gap: 28px;
  padding: 12px;
}
</style>
