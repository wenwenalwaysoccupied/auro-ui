<script setup lang="ts">
import { computed, ref } from 'vue';
import { Icon, Layout, LayoutHeader } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const active = ref('overview');
const sections = [
  { key: 'overview', label: '工作概览', icon: 'grid' },
  { key: 'projects', label: '项目列表', icon: 'code' },
  { key: 'settings', label: '空间设置', icon: 'sun' },
];
const current = computed(() => sections.find((section) => section.key === active.value)!);
</script>
<template>
  <Layout :sidebar-width="200" class="auro-layout-demo">
    <template #header>
      <LayoutHeader>
        <div class="auro-layout-demo__brand">
          <span><Icon name="grid" :size="20" /></span><strong>项目空间</strong>
        </div>
        <div class="auro-layout-demo__user">
          <span>林一</span><span class="auro-layout-demo__avatar">林</span>
        </div>
      </LayoutHeader>
    </template>
    <template #aside>
      <p class="auro-layout-demo__caption">工作空间</p>
      <nav aria-label="布局示例导航" class="auro-layout-demo__nav">
        <button
          v-for="section in sections"
          :key="section.key"
          type="button"
          :aria-current="active === section.key ? 'page' : undefined"
          @click="active = section.key"
        >
          <Icon :name="section.icon" :size="18" />{{ section.label }}
        </button>
      </nav>
    </template>
    <div class="auro-layout-demo__heading">
      <div>
        <p>工作空间 / {{ current.label }}</p>
        <h3>{{ current.label }}</h3>
      </div>
      <span>个人空间</span>
    </div>
    <section class="auro-layout-demo__content" :aria-label="current.label">
      <div class="auro-layout-demo__content-title">
        <Icon :name="current.icon" :size="20" /><strong>{{ current.label }}</strong>
      </div>
      <p>主内容区域随侧边导航切换，页头与页脚保持原位。</p>
      <div class="auro-layout-demo__placeholder" aria-hidden="true">
        <span></span><span></span><span></span>
      </div>
    </section>
    <template #footer
      ><div class="auro-layout-demo__footer">
        <span>Auro UI</span><span>Header · Aside · Main · Footer</span>
      </div></template
    >
  </Layout>
</template>
<style scoped>
.auro-layout-demo__brand,
.auro-layout-demo__user,
.auro-layout-demo__content-title {
  display: flex;
  align-items: center;
  gap: 10px;
}

.auro-layout-demo__brand > span,
.auro-layout-demo__avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: #fff0e9;
  color: #b94f2f;
}

.auro-layout-demo__brand strong {
  font-size: 16px;
  font-weight: 600;
}

.auro-layout-demo__user {
  font-size: 14px;
  color: #667085;
}

.auro-layout-demo__avatar {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: #f0f2f6;
  color: #475467;
  font-size: 13px;
}

.auro-layout-demo__caption {
  margin: 0 10px 12px;
  color: #98a2b3;
  font-size: 12px;
}

.auro-layout-demo__nav {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.auro-layout-demo__nav button {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1 1 130px;
  padding: 10px 12px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: #667085;
  text-align: left;
  font: inherit;
  font-size: 14px;
  cursor: pointer;
}

.auro-layout-demo__nav button:hover {
  background: #f7f8fa;
}

.auro-layout-demo__nav button[aria-current] {
  background: #fff2ec;
  color: #b94f2f;
  font-weight: 500;
}

.auro-layout-demo__nav button:focus-visible {
  outline: 3px solid var(--au-color-focus);
}

.auro-layout-demo__heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 20px;
}

.auro-layout-demo__heading p {
  margin: 0 0 8px;
  color: #98a2b3;
  font-size: 12px;
}

.auro-layout-demo__heading h3 {
  margin: 0;
  font-size: 22px;
  font-weight: 600;
  color: #263142;
}

.auro-layout-demo__heading > span {
  padding: 4px 9px;
  border: 1px solid #e3e7ed;
  border-radius: 5px;
  background: #fff;
  color: #667085;
  font-size: 12px;
}

.auro-layout-demo__content {
  padding: 24px;
  border: 1px solid #e8ebf0;
  border-radius: 8px;
  background: #fff;
  color: #475467;
}

.auro-layout-demo__content-title strong {
  font-size: 15px;
  font-weight: 500;
}

.auro-layout-demo__content p {
  margin: 12px 0 24px;
  color: #98a2b3;
  font-size: 14px;
}

.auro-layout-demo__placeholder {
  display: grid;
  gap: 10px;
}

.auro-layout-demo__placeholder span {
  width: 100%;
  max-width: 400px;
  height: 8px;
  border-radius: 3px;
  background: #f2f4f7;
}

.auro-layout-demo__placeholder span:nth-child(2) {
  width: 80%;
}

.auro-layout-demo__placeholder span:nth-child(3) {
  width: 60%;
}

.auro-layout-demo__footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px;
  font-size: 12px;
  color: #98a2b3;
}
</style>
