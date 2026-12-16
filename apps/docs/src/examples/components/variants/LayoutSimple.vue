<script setup lang="ts">
import { Icon, Layout, LayoutHeader } from '@aurorz/ui';
import '@aurorz/ui/style.css';
</script>
<template>
  <Layout class="auro-simple-layout">
    <template #header
      ><LayoutHeader
        ><strong><Icon name="grid" :size="18" />Auro UI</strong
        ><span class="auro-simple-layout__label">上下布局</span></LayoutHeader
      ></template
    >
    <div class="auro-simple-layout__content">
      <div class="auro-simple-layout__icon"><Icon name="code" :size="24" /></div>
      <h3>内容从这里开始</h3>
      <p>不提供 aside 插槽时，主内容区域占满宽度。</p>
      <div class="auro-simple-layout__cards">
        <div><strong>Header</strong><span>标题与操作</span></div>
        <div><strong>Main</strong><span>页面主体</span></div>
        <div><strong>Footer</strong><span>附加信息</span></div>
      </div>
    </div>
    <template #footer><span class="auro-simple-layout__label">Auro UI · 页面页脚</span></template>
  </Layout>
</template>
<style scoped>
.auro-simple-layout strong {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  font-weight: 600;
}

.auro-simple-layout__label {
  color: #98a2b3;
  font-size: 13px;
}

.auro-simple-layout__content {
  max-width: 620px;
  margin: 0 auto;
  padding: 12px 0;
  color: #344054;
}

.auro-simple-layout__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border: 1px solid #e3e7ed;
  border-radius: 12px;
  background: #fff;
  color: #667085;
}

.auro-simple-layout h3 {
  margin: 16px 0 8px;
  font-size: 24px;
  font-weight: 600;
}

.auro-simple-layout p {
  margin: 0;
  color: #667085;
  font-size: 14px;
}

.auro-simple-layout__cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
  gap: 12px;
  margin-top: 28px;
}

.auro-simple-layout__cards > div {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 16px;
  border: 1px solid #e3e7ed;
  border-radius: 8px;
  background: #fff;
}

.auro-simple-layout__cards strong {
  font-size: 14px;
}

.auro-simple-layout__cards span {
  font-size: 13px;
  color: #98a2b3;
}
</style>
