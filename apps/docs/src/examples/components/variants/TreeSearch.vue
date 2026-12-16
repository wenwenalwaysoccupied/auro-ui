<script setup lang="ts">
import { ref } from 'vue';
import { Tree, Switch, Button, Space, type TreeNode, type ChoiceValue } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const expanded = ref<ChoiceValue[]>(['src']);
const checked = ref<ChoiceValue[]>([]);
const strict = ref(true);
const data: TreeNode[] = [
  {
    key: 'src',
    label: '源代码',
    children: [
      {
        key: 'components',
        label: '组件',
        children: [
          { key: 'button', label: 'Button 按钮' },
          { key: 'input', label: 'Input 输入框' },
        ],
      },
      { key: 'utils', label: '工具函数' },
      {
        key: 'private',
        label: '受限目录',
        disabled: true,
        children: [{ key: 'secret', label: '内部配置' }],
      },
    ],
  },
  { key: 'docs', label: '使用文档' },
];
</script>
<template>
  <Space style="margin-bottom: 20px"
    ><Switch v-model="strict" label="独立勾选" /><span>独立勾选</span
    ><Button size="small" @click="expanded = ['src', 'components']">展开全部</Button
    ><Button size="small" @click="expanded = []">全部收起</Button></Space
  >
  <div style="max-width: 400px">
    <Tree
      v-model:expanded-keys="expanded"
      v-model:checked-keys="checked"
      :data="data"
      checkable
      :check-strictly="strict"
      filterable
      label="搜索目录"
    />
  </div>
  <p role="status">已勾选：{{ checked.join(', ') || '无' }}</p>
</template>
