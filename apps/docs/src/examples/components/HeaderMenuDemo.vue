<script setup lang="ts">
import { ref } from 'vue';
import { HeaderMenu, type MenuItem } from '@aurorz/ui';
const active = ref('overview');
const items: MenuItem[] = [
  { key: 'overview', label: '工作概览' },
  {
    key: 'projects',
    label: '项目空间',
    children: [
      { key: 'all', label: '全部项目' },
      { key: 'recent', label: '最近访问' },
      {
        key: 'team',
        label: '团队空间',
        children: [
          { key: 'design', label: '设计团队' },
          { key: 'engineering', label: '研发团队' },
        ],
      },
      { key: 'archived', label: '归档项目', disabled: true },
    ],
  },
  {
    key: 'resources',
    label: '资源中心',
    children: [
      { key: 'assets', label: '素材管理' },
      { key: 'templates', label: '模板中心' },
    ],
  },
  { key: 'settings', label: '设置' },
];
import '@aurorz/ui/style.css';
</script>
<template>
  <div class="auro-menu-demo">
    <HeaderMenu v-model="active" :items="items"
      ><template #logo
        ><span class="auro-mini-brand">a<span>u</span></span></template
      ></HeaderMenu
    >
  </div>
  <p class="auro-demo-note" role="status">
    当前选择：{{ active }} · 横向滚动导航，子菜单会跟随父项。
  </p>
</template>

<style scoped>
.auro-menu-demo {
  width: 100%;
}

.auro-mini-brand {
  font:
    26px/1 Georgia,
    serif;
  letter-spacing: -5px;
  padding-right: 5px;
}

.auro-mini-brand span {
  color: var(--au-color-primary);
}
</style>
