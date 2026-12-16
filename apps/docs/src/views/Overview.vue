<script setup lang="ts">
import { ref } from 'vue';
import { RouterLink } from 'vue-router';
import { Button, Input, Icon, Tag, Space, Table, HeaderMenu, Carousel } from '@aurorz/ui';
import { landscapeSlides } from '../examples/carousel-items';
const keyword = ref('');
const saved = ref(false);
const active = ref('overview');
const showTag = ref(true);
const menu = [
  { key: 'overview', label: '总览' },
  {
    key: 'data',
    label: '数据报表',
    children: [
      { key: 'monthly', label: '月度报表' },
      { key: 'annual', label: '年度报表' },
    ],
  },
  { key: 'team', label: '团队' },
];
const rows = [
  { id: 1, name: '设计资源', state: '已发布' },
  { id: 2, name: '产品文档', state: '审核中' },
  { id: 3, name: '团队空间', state: '已发布' },
];
</script>
<template>
  <div class="auro-start">
    <header class="auro-start-heading">
      <div>
        <p class="auro-start-caption">Vue 3 · TypeScript</p>
        <h1>Auro UI</h1>
      </div>
      <div class="auro-start-actions">
        <RouterLink to="/components/button" class="au-button au-button--primary"
          >浏览全部组件</RouterLink
        >
        <RouterLink to="/utils" class="au-button">查找工具函数</RouterLink>
      </div>
    </header>
    <section aria-labelledby="preview-heading">
      <div class="auro-gallery-heading">
        <h2 id="preview-heading">组件预览</h2>
        <span>以下示例可直接操作</span>
      </div>
      <div class="auro-gallery">
        <article class="auro-gallery-card">
          <div class="auro-gallery-preview auro-gallery-preview--buttons">
            <Space
              ><Button variant="primary" @click="saved = !saved"
                ><Icon :name="saved ? 'check' : 'plus'" :size="16" />{{
                  saved ? '已创建' : '创建项目'
                }}</Button
              ><Button>取消</Button></Space
            >
            <Space
              ><Button size="small">小尺寸</Button><Button size="small" disabled>禁用状态</Button
              ><Button size="small" loading>处理中</Button></Space
            >
          </div>
          <RouterLink to="/components/button" class="auro-gallery-caption"
            ><h3>按钮 <span>Button</span></h3>
            <p>操作层级、尺寸与反馈状态</p></RouterLink
          >
        </article>
        <article class="auro-gallery-card">
          <div class="auro-gallery-preview">
            <Input v-model="keyword" label="搜索项目" placeholder="输入关键词…" clearable
              ><template #prefix><Icon name="search" :size="18" /></template
            ></Input>
          </div>
          <RouterLink to="/components/input" class="auro-gallery-caption"
            ><h3>输入框 <span>Input</span></h3>
            <p>双向绑定、清空与输入校验</p></RouterLink
          >
        </article>
        <article class="auro-gallery-card">
          <div class="auro-gallery-preview auro-gallery-preview--tags">
            <Space
              ><Tag tone="success">已发布</Tag><Tag tone="warning">审核中</Tag
              ><Tag tone="danger">未通过</Tag></Space
            >
            <Space
              ><Tag>默认标签</Tag><Tag v-if="showTag" closable @close="showTag = false">可关闭</Tag
              ><Button v-else size="small" variant="ghost" @click="showTag = true"
                >恢复标签</Button
              ></Space
            >
          </div>
          <RouterLink to="/components/tags" class="auro-gallery-caption"
            ><h3>标签 <span>Tag</span></h3>
            <p>状态颜色与可关闭标签</p></RouterLink
          >
        </article>
        <article class="auro-gallery-card">
          <div class="auro-gallery-preview auro-gallery-preview--menu">
            <HeaderMenu v-model="active" :items="menu" />
          </div>
          <RouterLink to="/components/header-menu" class="auro-gallery-caption"
            ><h3>顶部导航 <span>HeaderMenu</span></h3>
            <p>多级菜单、滚动定位与键盘操作</p></RouterLink
          >
        </article>
        <article class="auro-gallery-card">
          <div class="auro-gallery-preview auro-gallery-preview--table">
            <Table
              :data="rows"
              :columns="[
                { key: 'name', title: '名称', sortable: true },
                { key: 'state', title: '状态' },
              ]"
              ><template #cell-state="{ value }"
                ><Tag :tone="value === '已发布' ? 'success' : 'warning'">{{ value }}</Tag></template
              ></Table
            >
          </div>
          <RouterLink to="/components/table" class="auro-gallery-caption"
            ><h3>表格 <span>Table</span></h3>
            <p>列排序与自定义单元格</p></RouterLink
          >
        </article>
        <article class="auro-gallery-card">
          <div class="auro-gallery-preview auro-gallery-preview--carousel">
            <Carousel :items="landscapeSlides" :height="180" label="概览风景轮播" />
          </div>
          <RouterLink to="/components/carousel" class="auro-gallery-caption"
            ><h3>轮播 <span>Carousel</span></h3>
            <p>图片切换、分页与触屏手势</p></RouterLink
          >
        </article>
      </div>
    </section>
  </div>
</template>
