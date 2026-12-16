<script setup lang="ts">
import { ref } from 'vue';
import { Dropdown, Icon } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const action = ref('未选择');
const items = [
  { key: 'edit', label: '编辑项目' },
  { key: 'copy', label: '复制链接' },
  { key: 'archive', label: '归档项目', disabled: true },
  { key: 'delete', label: '删除项目', danger: true, divided: true },
];
</script>
<template>
  <Dropdown :items="items" label="自定义操作" @select="(item) => (action = item.label)"
    ><Icon name="grid" :size="16" />更多操作<template #item="{ item }"
      ><span style="display: inline-flex; align-items: center; gap: 10px"
        ><Icon :name="item.key === 'copy' ? 'copy' : 'code'" :size="16" />{{ item.label }}</span
      ></template
    ></Dropdown
  >
  <p role="status">{{ action }}</p>
</template>
