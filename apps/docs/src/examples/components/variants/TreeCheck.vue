<script setup lang="ts">
import { ref } from 'vue';
import { Tree, type TreeNode, type ChoiceValue } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const checked = ref<ChoiceValue[]>(['button']);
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
  <div style="max-width: 400px">
    <Tree
      v-model:checked-keys="checked"
      :data="data"
      :default-expanded-keys="['src', 'components']"
      checkable
      label="勾选目录"
    />
  </div>
  <p role="status">
    已勾选：{{ checked.join(', ') || '无' }}；父子节点关联，禁用分支不参与批量勾选。
  </p>
</template>
