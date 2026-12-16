<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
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
const links = computed(() =>
  [
    { id: 'examples', title: '示例', show: true },
    { id: 'props', title: '属性', show: api.value.props.length },
    { id: 'events', title: '事件', show: api.value.events?.length },
    { id: 'slots', title: '插槽', show: api.value.slots?.length },
    { id: 'methods', title: '方法', show: api.value.methods?.length },
    { id: 'types', title: '数据结构', show: api.value.types?.length },
  ].filter((link) => link.show),
);
function jump(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
</script>
<template>
  <article :key="item.name" class="auro-component-page">
    <header class="auro-doc-heading">
      <h1>
        {{ item.title }}<span>{{ item.chinese }}</span>
      </h1>
      <nav aria-label="本页内容">
        <button v-for="link in links" :key="link.id" type="button" @click="jump(link.id)">
          {{ link.title }}
        </button>
      </nav>
    </header>
    <section id="examples" class="auro-doc-example">
      <h2>示例</h2>
      <section
        v-for="demo in example"
        :key="demo.file"
        class="auro-demo-section"
        :aria-label="demo.title"
      >
        <h3>{{ demo.title }}</h3>
        <p class="auro-demo-description">{{ demo.description }}</p>
        <ExampleBlock :code="demo.code" :data-source-file="demo.file">
          <component :is="demo.component" />
        </ExampleBlock>
      </section>
    </section>
    <ApiReference :api="api" />
  </article>
</template>
