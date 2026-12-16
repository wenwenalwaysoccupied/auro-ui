<script setup lang="ts">
import { Carousel, type CarouselItem } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const items: CarouselItem[] = [
  { key: 'intro', title: '认识 Auro', description: '淡入淡出切换内容' },
  { key: 'start', title: '开始使用', description: '支持鼠标、键盘和触屏' },
  { key: 'finish', title: '完成配置', description: '最后一页不再向后切换' },
];
</script>
<template>
  <Carousel :items="items" effect="fade" :loop="false" :height="240" label="淡入与非循环示例" />
</template>
