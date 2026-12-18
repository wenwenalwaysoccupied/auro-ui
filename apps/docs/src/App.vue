<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { RouterLink, RouterView, useRoute } from 'vue-router';
import { Icon, version } from '@aurorz/ui';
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
        <svg
          class="auro-brand__mark"
          width="26"
          height="26"
          viewBox="0 0 26 26"
          fill="none"
          aria-hidden="true"
        >
          <rect width="26" height="26" rx="6" fill="currentColor" />
          <path d="M7 18V12a6 6 0 0 1 12 0v6M7 14h12" stroke="white" stroke-width="2.2" />
        </svg>
        <span>Auro <b>UI</b></span>
      </RouterLink>
      <span class="auro-version">{{ version }}</span>
      <nav class="auro-topnav" aria-label="主导航">
        <RouterLink to="/">概览</RouterLink>
        <RouterLink to="/components/button" :class="{ 'auro-topnav__active': isComponents }"
          >组件</RouterLink
        >
        <RouterLink to="/utils">工具函数</RouterLink>
      </nav>
      <a
        class="auro-github-link"
        href="https://github.com/wenwenalwaysoccupied/auro-ui"
        target="_blank"
        rel="noreferrer"
        aria-label="在 GitHub 查看 Auro UI 源码"
      >
        <svg
          focusable="false"
          data-icon="github"
          width="1.2em"
          height="1.2em"
          fill="currentColor"
          aria-hidden="true"
          viewBox="64 64 896 896"
        >
          <path
            d="M511.6 76.3C264.3 76.2 64 276.4 64 523.5 64 718.9 189.3 885 363.8 946c23.5 5.9 19.9-10.8 19.9-22.2v-77.5c-135.7 15.9-141.2-73.9-150.3-88.9C215 726 171.5 718 184.5 703c30.9-15.9 62.4 4 98.9 57.9 26.4 39.1 77.9 32.5 104 26 5.7-23.5 17.9-44.5 34.7-60.8-140.6-25.2-199.2-111-199.2-213 0-49.5 16.3-95 48.3-131.7-20.4-60.5 1.9-112.3 4.9-120 58.1-5.2 118.5 41.6 123.2 45.3 33-8.9 70.7-13.6 112.9-13.6 42.4 0 80.2 4.9 113.5 13.9 11.3-8.6 67.3-48.8 121.3-43.9 2.9 7.7 24.7 58.3 5.5 118 32.4 36.8 48.9 82.7 48.9 132.3 0 102.2-59 188.1-200 212.9a127.5 127.5 0 0138.1 91v112.5c.8 9 0 17.9 15 17.9 177.1-59.7 304.6-227 304.6-424.1 0-247.2-200.4-447.3-447.5-447.3z"
          ></path>
        </svg>
        <span class="auro-github-link__tooltip" role="tooltip">Github</span>
      </a>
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
      <div class="auro-directory-heading">
        <span>组件</span>
      </div>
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
            :title="`${item.title} ${item.chinese}`"
            :class="{ 'auro-sidebar__active': route.params.name === item.name }"
            ><span class="auro-sidebar__name">{{ item.title }}</span
            ><span>{{ item.chinese }}</span></RouterLink
          >
        </div>
      </nav>
      <p v-if="!visibleGroups.length" class="auro-directory-empty">未找到组件</p>
    </aside>
    <main id="main-content" class="auro-main" tabindex="-1"><RouterView /></main>
    <footer class="auro-page-footer"><span>Auro UI</span><span>组件文档 · Vue 3</span></footer>
  </div>
</template>
