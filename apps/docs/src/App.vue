<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { RouterLink, RouterView, useRoute } from 'vue-router';
import { Icon } from '@aurorz/ui';
import { componentCatalog } from './examples/catalog';
const route = useRoute();
const mobileOpen = ref(false);
const componentSearch = ref('');
const visibleGroups = computed(() =>
  groups
    .map((group) => ({
      name: group,
      items: componentCatalog.filter(
        (item) =>
          item.group === group &&
          `${item.title} ${item.chinese}`
            .toLowerCase()
            .includes(componentSearch.value.trim().toLowerCase()),
      ),
    }))
    .filter((group) => group.items.length),
);
const isComponents = computed(() => route.path.startsWith('/components'));
const groups = ['基础', '表单', '布局', '导航', '数据', '反馈', '业务'];
watch(
  () => route.path,
  () => {
    mobileOpen.value = false;
  },
);
</script>
<template>
  <div class="auro-shell" :class="{ 'auro-shell--catalog': isComponents }">
    <a class="auro-skip-link" href="#main-content">跳转到内容</a>
    <header class="auro-topbar">
      <RouterLink to="/" class="auro-brand" aria-label="Auro UI 首页">
        <span class="auro-brand__mark" aria-hidden="true">a<span>u</span></span>
        <span>Auro <b>UI</b></span>
      </RouterLink>
      <nav class="auro-topnav" aria-label="主导航">
        <RouterLink to="/">概览</RouterLink>
        <RouterLink to="/components/button" :class="{ 'auro-topnav__active': isComponents }"
          >组件</RouterLink
        >
        <RouterLink to="/utils">工具函数</RouterLink>
      </nav>
      <button
        v-if="isComponents"
        class="auro-mobile-toggle"
        type="button"
        aria-label="切换组件目录"
        aria-controls="component-directory"
        :aria-expanded="mobileOpen"
        @click="mobileOpen = !mobileOpen"
      >
        <Icon name="grid" />
      </button>
    </header>
    <button
      v-if="mobileOpen && isComponents"
      class="auro-sidebar-backdrop"
      type="button"
      aria-label="关闭组件目录"
      @click="mobileOpen = false"
    ></button>
    <aside
      v-if="isComponents"
      id="component-directory"
      class="auro-sidebar"
      :class="{ 'auro-sidebar--open': mobileOpen }"
      aria-label="组件目录"
    >
      <label class="auro-directory-search"
        ><Icon name="search" :size="17" /><input
          v-model="componentSearch"
          type="search"
          aria-label="搜索组件"
          placeholder="搜索组件…"
          @keydown.esc="componentSearch = ''"
      /></label>
      <nav aria-label="组件">
        <div v-for="group in visibleGroups" :key="group.name" class="auro-sidebar__group">
          <h3>{{ group.name }}</h3>
          <RouterLink
            v-for="item in group.items"
            :key="item.name"
            :to="`/components/${item.name}`"
            :class="{ 'auro-sidebar__active': route.params.name === item.name }"
            >{{ item.title }}<span>{{ item.chinese }}</span></RouterLink
          >
        </div>
      </nav>
      <p v-if="!visibleGroups.length" class="auro-directory-empty">未找到组件</p>
    </aside>
    <main id="main-content" class="auro-main" tabindex="-1"><RouterView /></main>
    <footer class="auro-page-footer"><span>Auro UI</span><span>组件文档 · Vue 3</span></footer>
  </div>
</template>
