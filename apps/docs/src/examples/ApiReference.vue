<script setup lang="ts">
import { computed } from 'vue';
import type { ComponentApi } from './component-api';
const props = defineProps<{ api: ComponentApi }>();
const memberSections = computed(() =>
  [
    {
      id: 'events',
      title: '事件',
      columns: ['事件名', '回调参数', '触发时机'],
      rows: props.api.events,
    },
    {
      id: 'slots',
      title: '插槽',
      columns: ['插槽名', '作用域参数', '说明'],
      rows: props.api.slots,
    },
    {
      id: 'methods',
      title: '暴露方法',
      columns: ['方法名', '签名', '说明'],
      rows: props.api.methods,
    },
  ].filter((section) => section.rows?.length),
);
</script>
<template>
  <div class="auro-api">
    <section v-if="api.props.length" id="props" class="auro-api__section">
      <h2>属性 <span>Props</span></h2>
      <div class="auro-api__scroll">
        <table class="auro-api__table">
          <thead>
            <tr>
              <th>属性名</th>
              <th>说明</th>
              <th>类型 / 可选值</th>
              <th>默认值</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="prop in api.props" :key="prop.name">
              <td>
                <code>{{ prop.name }}</code>
              </td>
              <td>{{ prop.description }}</td>
              <td>
                <code>{{ prop.type }}</code>
              </td>
              <td>
                <code>{{ prop.default }}</code>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
    <section
      v-for="section in memberSections"
      :id="section.id"
      :key="section.id"
      class="auro-api__section"
    >
      <h2>{{ section.title }}</h2>
      <div class="auro-api__scroll">
        <table class="auro-api__table auro-api__table--members">
          <thead>
            <tr>
              <th v-for="column in section.columns" :key="column">{{ column }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in section.rows" :key="row.name">
              <td>
                <code>{{ row.name }}</code>
              </td>
              <td>
                <code>{{ row.signature }}</code>
              </td>
              <td>{{ row.description }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
    <section v-if="api.types?.length" id="types" class="auro-api__section">
      <h2>数据结构</h2>
      <div v-for="type in api.types" :key="type.name" class="auro-api__type">
        <h3>{{ type.name }}</h3>
        <div class="auro-api__scroll">
          <table class="auro-api__table auro-api__table--members">
            <thead>
              <tr>
                <th>字段</th>
                <th>类型</th>
                <th>说明</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="field in type.fields" :key="field.name">
                <td>
                  <code>{{ field.name }}</code>
                </td>
                <td>
                  <code>{{ field.signature }}</code>
                </td>
                <td>{{ field.description }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
    <section v-if="api.notes?.length" id="notes" class="auro-api__section">
      <h2>使用说明</h2>
      <ul class="auro-api__notes">
        <li v-for="note in api.notes" :key="note">{{ note }}</li>
      </ul>
    </section>
  </div>
</template>
