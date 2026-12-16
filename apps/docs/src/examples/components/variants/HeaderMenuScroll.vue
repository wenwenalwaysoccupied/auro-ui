<script setup lang="ts">
import { ref } from 'vue';
import { HeaderMenu, Icon, type MenuItem } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const active = ref('overview');
const items: MenuItem[] = [
  { key: 'overview', label: '工作概览' },
  { key: 'projects', label: '项目管理' },
  { key: 'team', label: '团队成员' },
  {
    key: 'assets',
    label: '资源中心',
    children: [
      { key: 'images', label: '图片素材' },
      { key: 'files', label: '文件管理' },
    ],
  },
  { key: 'reports', label: '数据报表' },
  { key: 'activity', label: '活动记录' },
  { key: 'notifications', label: '消息通知' },
  { key: 'settings', label: '空间设置' },
  { key: 'help', label: '帮助中心' },
  { key: 'archive', label: '归档项目' },
];
</script>
<template>
  <div class="auro-header-scroll-demo">
    <HeaderMenu v-model="active" :items="items" label="横向滚动导航示例">
      <template #logo
        ><span class="auro-header-scroll-demo__logo"><Icon name="grid" :size="20" /></span
      ></template>
      <template #user><span class="auro-header-scroll-demo__user">林</span></template>
    </HeaderMenu>
    <div class="auro-header-scroll-demo__hint">
      <span>点击两侧箭头，或用触控板、手机左右滑动。</span
      ><span role="status">当前：{{ active }}</span>
    </div>
  </div>
</template>
<style scoped>
.auro-header-scroll-demo {
  width: 100%;
  max-width: 640px;
}

.auro-header-scroll-demo__logo {
  display: inline-flex;
  color: #b94f2f;
}

.auro-header-scroll-demo__user {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #f0f2f6;
  color: #667085;
  font-size: 13px;
}

.auro-header-scroll-demo__hint {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 10px 24px;
  margin-top: 16px;
  color: #667085;
  font-size: 14px;
  line-height: 1.8;
}
</style>
