<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import { Icon } from '@aurorz/ui';
import { componentCatalog } from '../examples/catalog';
import { componentExamples } from '../examples/component-examples';
import { componentApi, type ComponentApi } from '../examples/component-api';
import ApiReference from '../examples/ApiReference.vue';
import ExampleBlock from '../examples/ExampleBlock.vue';
const route = useRoute();
const item = computed(
  () => componentCatalog.find((item) => item.name === route.params.name) ?? componentCatalog[0],
);
const example = computed(() => componentExamples[item.value.name]);
const api = computed<ComponentApi>(() => componentApi[item.value.name]);
const activeId = ref('examples');
const links = computed(() =>
  [
    { id: 'examples', title: '使用示例', show: true },
    { id: 'props', title: '属性', show: api.value.props.length },
    { id: 'events', title: '事件', show: api.value.events?.length },
    { id: 'slots', title: '插槽', show: api.value.slots?.length },
    { id: 'methods', title: '方法', show: api.value.methods?.length },
    { id: 'types', title: '数据结构', show: api.value.types?.length },
    { id: 'notes', title: '使用说明', show: api.value.notes?.length },
  ].filter((link) => link.show),
);
const neighbors = computed(() => {
  const index = componentCatalog.findIndex((entry) => entry.name === item.value.name);
  return { previous: componentCatalog[index - 1], next: componentCatalog[index + 1] };
});
function jump(id: string) {
  activeId.value = id;
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function updateActive() {
  const ids = links.value.map((link) => link.id);
  let active = ids[0];
  for (const id of ids) {
    const element = document.getElementById(id);
    if (element && element.getBoundingClientRect().top <= 150) active = id;
  }
  activeId.value = active;
}
watch(
  () => item.value.name,
  async () => {
    activeId.value = 'examples';
    await nextTick();
    window.scrollTo({ top: 0 });
  },
);
onMounted(() => window.addEventListener('scroll', updateActive, { passive: true }));
onUnmounted(() => window.removeEventListener('scroll', updateActive));
</script>
<template>
  <div class="auro-document-layout">
    <article :key="item.name" class="auro-component-page">
      <header class="auro-doc-heading">
        <p class="auro-doc-breadcrumb">组件 <span>/</span> {{ item.group }}</p>
        <h1>
          {{ item.title }}<span>{{ item.chinese }}</span>
        </h1>
        <p class="auro-doc-description">{{ item.description }}</p>
      </header>

      <section id="examples" class="auro-doc-example">
        <div class="auro-doc-section-heading">
          <h2>使用示例</h2>
        </div>
        <section
          v-for="(demo, index) in example"
          :id="`example-${index}`"
          :key="demo.file"
          class="auro-demo-section"
          :aria-label="demo.title"
        >
          <div class="auro-demo-heading">
            <h3>{{ demo.title }}</h3>
          </div>
          <p class="auro-demo-description">{{ demo.description }}</p>
          <ExampleBlock :code="demo.code" :data-source-file="demo.file"
            ><component :is="demo.component"
          /></ExampleBlock>
        </section>
      </section>
      <ApiReference :api="api" />
      <nav class="auro-document-pagination" aria-label="相邻组件">
        <RouterLink
          v-if="neighbors.previous"
          class="auro-document-pagination__previous"
          :to="`/components/${neighbors.previous.name}`"
          :aria-label="`上一组件：${neighbors.previous.title} ${neighbors.previous.chinese}`"
        >
          <Icon name="chevron-left" :size="16" />
          <span>{{ neighbors.previous.title }}</span>
          <span class="auro-document-pagination__translation">{{
            neighbors.previous.chinese
          }}</span>
        </RouterLink>
        <RouterLink
          v-if="neighbors.next"
          class="auro-document-pagination__next"
          :to="`/components/${neighbors.next.name}`"
          :aria-label="`下一组件：${neighbors.next.title} ${neighbors.next.chinese}`"
        >
          <span>{{ neighbors.next.title }}</span>
          <span class="auro-document-pagination__translation">{{ neighbors.next.chinese }}</span>
          <Icon name="chevron-right" :size="16" />
        </RouterLink>
      </nav>
    </article>
    <nav class="auro-document-toc" aria-label="本页内容">
      <p>本页内容</p>
      <button
        v-for="link in links"
        :key="link.id"
        type="button"
        :class="{ 'auro-document-toc__active': activeId === link.id }"
        :aria-current="activeId === link.id ? 'location' : undefined"
        @click="jump(link.id)"
      >
        {{ link.title }}
      </button>
    </nav>
  </div>
</template>
