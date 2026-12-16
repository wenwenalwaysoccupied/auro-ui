# 快速开始

Auro UI 是基于 Vue 3.5 和 TypeScript 的组件库；Auro Utils 是可以单独安装的工具包。当前工作区为 `1.0.0-beta.0`，尚未执行真实 npm 发布。以下 npm 安装命令在发布完成后适用；本地先通过 workspace 或打包产物体验。

## 环境

- Vue 3.5+
- Node.js 20.19+；CI 使用 Node.js 24
- 推荐 pnpm 10.12.1，仓库通过 packageManager 精确固定
- 当前版本面向支持原生 ES2022、CSS 变量与现代布局的浏览器

## 安装与使用

```sh
pnpm add @aurorz/ui@next vue
pnpm add @aurorz/utils@next
```

```vue
<script setup lang="ts">
import { Button } from '@aurorz/ui';
import '@aurorz/ui/button/style.css';
</script>

<template>
  <Button variant="primary">开始构建</Button>
</template>
```

## 全量注册

```ts
import { createApp } from 'vue';
import AuroUI from '@aurorz/ui';
import '@aurorz/ui/style.css';
import App from './App.vue';

createApp(App).use(AuroUI).mount('#app');
```

模板使用 `au-button`、`au-header-menu` 等名称。全量注册会引入全部组件；追求小体积时使用命名导入或组件子路径。

## 按需入口

```ts
import { Button } from '@aurorz/ui/button';
import '@aurorz/ui/button/style.css';
import { formatDate, unique } from '@aurorz/utils';
import { downloadFile } from '@aurorz/utils/browser';
import { useMouse } from '@aurorz/utils/vue';
```

工具默认入口不依赖 Vue 和 DOM。`browser` 入口导入本身安全，浏览器工具在调用时验证环境；`vue` 子入口需要安装 Vue。
