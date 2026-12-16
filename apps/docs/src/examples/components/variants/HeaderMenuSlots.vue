<script setup lang="ts">
import { ref } from 'vue';
import { Button, HeaderMenu, Icon } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const active = ref('home');
const user = ref('林一');
const items = [
  { key: 'home', label: '工作台' },
  { key: 'files', label: '文件' },
];
</script>
<template>
  <HeaderMenu
    v-model="active"
    :items="items"
    label="含品牌与用户操作的导航"
    class="auro-header-slots-demo"
  >
    <template #logo><strong class="auro-header-slots-demo__brand">Auro</strong></template>
    <template #user
      ><Button
        variant="ghost"
        class="auro-header-slots-demo__button"
        aria-label="切换当前用户"
        @click="user = user === '林一' ? '访客' : '林一'"
        ><Icon name="sun" /><span class="auro-header-slots-demo__name">{{ user }}</span></Button
      ></template
    >
  </HeaderMenu>
</template>

<style scoped>
.auro-header-slots-demo__brand {
  white-space: nowrap;
  font-size: 15px;
}

@media (width <= 600px) {
  .auro-header-slots-demo__name {
    display: none;
  }

  .auro-header-slots-demo__button {
    min-height: 32px;
    padding: 6px;
  }
}
</style>
