<script setup lang="ts">
import { ref } from 'vue';
import { Carousel, Button, Space } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const current = ref(0);
const autoplay = ref(false);
const items = [
  { key: 'design', title: '设计', description: '统一视觉语言' },
  { key: 'develop', title: '开发', description: '构建可靠交互' },
  { key: 'deliver', title: '交付', description: '让产品持续生长' },
];
</script>
<template>
  <Space style="margin-bottom: 16px"
    ><Button @click="autoplay = !autoplay">{{ autoplay ? '关闭自动播放' : '开启自动播放' }}</Button
    ><Button @click="current = (current + 1) % items.length">切换下一页</Button></Space
  >
  <Carousel
    v-model="current"
    :items="items"
    :autoplay="autoplay"
    :interval="2500"
    :show-arrows="false"
    :height="240"
    label="自定义内容轮播"
  >
    <template #default="{ item, index }"
      ><div style="padding: 32px">
        <span>0{{ index + 1 }}</span>
        <h3>{{ item.title }}</h3>
        <p>{{ item.description }}</p>
      </div></template
    >
  </Carousel>
</template>
