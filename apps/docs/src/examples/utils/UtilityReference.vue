<script setup lang="ts">
import { computed, ref, nextTick } from 'vue';
import { Icon } from '@aurorz/ui';
import {
  utilityCatalog,
  utilityCategories,
  type UtilityEntry,
  type UtilityCategory,
} from './catalog';
import UtilityPlayground from './UtilityPlayground.vue';
const search = ref('');
const category = ref<UtilityCategory | 'all'>('all');
const selected = ref<UtilityEntry>(utilityCatalog.find((tool) => tool.name === 'amountCapital')!);
const detail = ref<HTMLElement>();
const filtered = computed(() =>
  utilityCatalog.filter(
    (tool) =>
      (category.value === 'all' || tool.category === category.value) &&
      `${tool.name} ${tool.description}`.toLowerCase().includes(search.value.trim().toLowerCase()),
  ),
);
async function select(tool: UtilityEntry) {
  selected.value = tool;
  await nextTick();
  if (window.innerWidth <= 1100)
    detail.value?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function filter(value: UtilityCategory | 'all') {
  category.value = value;
  if (filtered.value.length && !filtered.value.some((tool) => tool.name === selected.value.name))
    selected.value = filtered.value[0];
}
</script>
<template>
  <div class="auro-utils-page">
    <header class="auro-utils-heading">
      <h1>工具函数</h1>
      <p>按名称或用途查找函数，点击函数名查看参数和运行结果。</p>
    </header>
    <div class="auro-utils-toolbar">
      <nav aria-label="工具分类">
        <button type="button" :aria-pressed="category === 'all'" @click="filter('all')">
          全部 <span>{{ utilityCatalog.length }}</span></button
        ><button
          v-for="group in utilityCategories"
          :key="group.key"
          type="button"
          :aria-pressed="category === group.key"
          @click="filter(group.key)"
        >
          {{ group.label }}
        </button>
      </nav>
      <label class="auro-utils-search"
        ><Icon name="search" :size="18" /><input
          v-model="search"
          type="search"
          aria-label="搜索工具函数"
          placeholder="搜索名称或用途…"
      /></label>
    </div>
    <div class="auro-utils-layout">
      <div class="auro-utils-list">
        <div class="auro-utils-list__summary">
          {{ filtered.length }} 个函数<span>函数名可点击试用</span>
        </div>
        <div class="auro-utils-table-scroll">
          <table class="auro-utils-table">
            <thead>
              <tr>
                <th>函数</th>
                <th>用途</th>
                <th>返回示例</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="tool in filtered"
                :key="tool.name"
                :class="{ 'auro-utils-row--selected': selected.name === tool.name }"
              >
                <td>
                  <button type="button" @click="select(tool)">{{ tool.name }}</button>
                </td>
                <td>{{ tool.description }}</td>
                <td>
                  <code>{{ tool.output }}</code>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-if="!filtered.length" class="auro-utils-empty">
          <Icon name="search" :size="24" />
          <p>没有找到相关函数</p>
          <button
            type="button"
            @click="
              search = '';
              filter('all');
            "
          >
            清除搜索和筛选
          </button>
        </div>
      </div>
      <div ref="detail" class="auro-utils-detail">
        <UtilityPlayground :key="selected.name" :tool="selected" />
      </div>
    </div>
  </div>
</template>
