# 新增组件开发流程

本文按当前 Auro UI 工程编写。命令在仓库根目录运行，示例使用尚未实现的 Badge 组件说明接入方式；本文不会自动生成组件。现有组件使用 TypeScript 和 Vue render 函数，不使用旧 vuecom 的 TSX 构建方式。

## 1. 先确定组件接口

先确定名称、使用场景、属性、默认值、事件、插槽、是否受控、键盘操作和禁用行为。命名保持一致：

| 项目         | 示例     |
| ------------ | -------- |
| 对外组件名   | Badge    |
| 文件及子路径 | badge    |
| Vue 注册名   | AuBadge  |
| 模板标签     | au-badge |
| CSS 前缀     | au-badge |
| 文档目录 key | badge    |

名称不能与已有导出、原生标签或别的组件冲突。需要 SSR 的组件不能在模块导入时读取 window / document；监听器、定时器和浮层都要在卸载时清理。原生 button、input 等优先保留原生语义。

## 2. 文件修改清单

以下是新增一个带独立样式和按需入口的组件通常需要修改的全部位置。

| 文件或目录（相对仓库根目录）                    | 操作       | 内容                                                               |
| ----------------------------------------------- | ---------- | ------------------------------------------------------------------ |
| packages/ui/src/components/badge.ts             | 新建       | props、emits、插槽、行为和公开类型；用 installable 包装            |
| packages/ui/src/index.ts                        | 修改       | import、命名 export、components 插件注册表；公开类型也从根入口导出 |
| packages/ui/vite.config.ts                      | 修改       | 组件构建入口数组添加 badge                                         |
| packages/ui/package.json                        | 修改       | exports 添加 ./badge 和 ./badge/style.css                          |
| packages/ui/src/styles/style.css                | 修改       | 新增 `/* @component badge */` 分段及 .au-badge 样式                |
| scripts/finalize-types.mjs                      | 修改       | 单组件 CSS 名称数组添加 badge；有依赖样式时修改 dependencies       |
| packages/ui/tests/badge.test.ts                 | 新建       | 验证组件主要行为、默认值、状态、事件和必要的边界                   |
| apps/docs/src/examples/components/BadgeDemo.vue | 新建       | 完整、可独立复制的基础示例                                         |
| apps/docs/src/examples/components/variants/     | 按需新建   | 复杂用法、禁用、受控、插槽等独立示例                               |
| apps/docs/src/examples/catalog.ts               | 修改       | 文档条目 badge、名称、中文名、分组、用途                           |
| apps/docs/src/examples/component-examples.ts    | 修改       | 为 badge 注册实际 SFC，用同文件的 raw 内容展示源码                 |
| apps/docs/src/examples/component-api.ts         | 修改       | badge 的属性、事件、插槽、方法和数据结构                           |
| scripts/check-package.mjs                       | 修改       | 添加该组件的外部包安装、入口、类型、SSR、注册和样式验证            |
| packages/ui/tests/examples.test.ts              | 核对并修改 | 当前组件数量 23、示例数量 69 是固定断言；按实际新增数量更新        |
| tests/e2e/docs.spec.ts                          | 核对并修改 | 默认按目录遍历组件，通常不用新加路由；有独特交互时加回归           |
| vitest.config.ts                                | 按需修改   | 要把新组件纳入覆盖率时，更新 include 中的组件名称列表              |
| apps/site/src/App.vue                           | 按需修改   | 5174 开发者测试页手动添加组件，不自动堆入所有组件                  |
| packages/ui/README.md、README.md                | 核对并修改 | 组件清单、使用入口和受影响的数量描述                               |
| .changeset/*.md                                 | 新建       | 新功能一般选择 @aurorz/ui 的 minor                                 |
| cspell.json                                     | 按需修改   | 合理的新专有名词，不把真实拼写错误加入白名单                       |

常规新增组件不需要修改应用路由、根 package.json 的依赖或 utils。只有增加新的文档分组才修改 apps/docs/src/App.vue 的 groups，优先使用现有“基础、表单、布局、导航、数据、反馈、业务”。

## 3. 实现组件

新增 packages/ui/src/components/badge.ts，例如：

```ts
import { defineComponent, h } from 'vue';
import { installable } from './shared.js';

export const Badge = installable(
  defineComponent({
    name: 'AuBadge',
    props: {
      value: { type: String, default: '' },
    },
    setup(props, { slots }) {
      return () => h('span', { class: 'au-badge' }, slots.default?.() ?? props.value);
    },
  }),
  'AuBadge',
);
```

源码内部 import 保持 `.js` 后缀，与当前 ESM 和声明生成规则一致。不要把所有组件类型都放到 shared.ts；只有真正共享的类型才放那里。专属类型放在本组件文件，并从根入口按需 export type。

在 packages/ui/src/index.ts 添加：

```ts
import { Badge } from './components/badge.js';
export { Badge } from './components/badge.js';
```

还必须将 Badge 放入该文件已有的 components 对象。仅写 export 能支持命名导入，但不会被 app.use(uiPlugin) 自动注册。

## 4. 接入构建、类型和 CSS

packages/ui/vite.config.ts 的组件入口数组添加 `'badge'`。packages/ui/package.json 的 exports 对象添加：

```json
{
  "./badge": {
    "import": {
      "types": "./dist/components/badge.d.ts",
      "default": "./dist/badge.js"
    },
    "require": {
      "types": "./dist/components/badge.d.cts",
      "default": "./dist/badge.cjs"
    }
  },
  "./badge/style.css": "./dist/styles/badge.css"
}
```

这是追加到现有 exports 的片段，不能覆盖整个 package.json。

在 packages/ui/src/styles/style.css 添加：

```css
/* @component badge */
.au-badge {
  display: inline-flex;
  padding: 2px 8px;
  border-radius: 4px;
  color: var(--au-color-text);
  background: var(--au-color-surface);
}
```

分段注释是 CSS 拆分脚本的输入，必须与 badge 构建名称一致。在 scripts/finalize-types.mjs 的名称数组添加 badge；如果内部使用 Button，则给 dependencies 添加 `badge: ['button']`。不要直接创建或修改 dist/styles/badge.css，产物由脚本生成。

根 tsconfig.json 已把 @aurorz/ui/* 映射到 components/* 和 src/*，普通组件无需再加映射。configs/aliases.ts 是 Vitest 的另一套源码别名：它目前并不把通用组件子路径映射到 components，因此源码单元测试优先相对导入本组件文件；若新测试使用包子路径，必须同步核对这份别名，不能依赖本地已有 dist 恰好通过。

## 5. 先做行为测试，再检查包入口

基础用例可以放在 packages/ui/tests/badge.test.ts：

```ts
import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { Badge } from '../src/components/badge';

describe('Badge', () => {
  it('uses slot content when provided', () => {
    const wrapper = mount(Badge, {
      props: { value: '默认值' },
      slots: { default: '自定义内容' },
    });
    expect(wrapper.text()).toBe('自定义内容');
  });
});
```

交互组件必须验证事件参数、禁用后不触发、v-model 更新、键盘与焦点等真实行为。布局、响应式尺寸、浮层滚动定位等依赖浏览器的行为放入 tests/e2e，而非只用 jsdom 推断。

scripts/check-package.mjs 会创建仓库外的消费项目并安装 tgz：为标准组件在 commonEntries 添加 `badge: ['Badge']`，根据需求补 props。该脚本已有插件注册、SSR 和 CJS 验证；同时在生成的 types.mts / types.cts 中加入 Badge 的类型消费、在 CSS 检查中加入 .au-badge。特殊组件不能直接套用默认的 Au + 导出名注册断言，需按真实名称调整。不要仅验证源文件存在。

## 6. 编写 5173 文档示例

新增 apps/docs/src/examples/components/BadgeDemo.vue：

```vue
<script setup lang="ts">
import { Badge } from '@aurorz/ui';
import '@aurorz/ui/style.css';
</script>

<template>
  <Badge value="待处理" />
  <Badge>自定义内容</Badge>
</template>
```

当前文档示例一致性检查要求示例从根入口导入 @aurorz/ui；开发者 site 用组件子路径检查按需入口。文档示例避免依赖相邻示例状态，必须包含完整 import、状态变量、事件处理和样式入口。

在 catalog.ts 末尾的数组中加入：

```ts
{
  name: 'badge',
  title: 'Badge',
  chinese: '徽标',
  group: '数据',
  description: '展示简短状态或数量。',
},
```

在 component-examples.ts 的 componentExamples 对象添加：

```ts
badge: [
  example('BadgeDemo', '基础用法', '通过 value 或默认插槽设置内容。'),
  // 若还有独立 SFC，则继续注册。
],
```

当前浏览器目录遍历规则要求除 Icon 外，每组至少两份示例。新增时提供两份有不同用途的真实示例，或根据组件实际复杂度明确调整该规则，不要为凑数量重复同一示例。组件数量与示例数量更新到实际值。

在 component-api.ts 的 componentApi 对象添加 badge，结构例如：

```ts
badge: {
  props: [prop('value', 'string', "''", '徽标内容；提供默认插槽时优先使用插槽。')],
  slots: [member('default', '—', '自定义徽标内容，优先于 value。')],
},
```

也可以将复杂组件的 API 放进 common-component-api.ts，再确认 componentApi 的合并逻辑已覆盖。属性写清类型、可选值、默认值、必填性、联动限制；事件写清回调参数和触发时机；实例方法、插槽作用域与对象字段单独说明。没有事件就不编造事件。

示例由 glob 自动加载，但只有 component-examples.ts 注册后才会显示。不要把源码再手抄一份写入页面：源码展示已经读取实际渲染的同一 SFC。

## 7. 在 5174 开发者 site 按需验证

```vue
<script setup lang="ts">
import { Badge } from '@aurorz/ui/badge';
import '@aurorz/ui/badge/style.css';
</script>

<template>
  <Badge value="开发中" />
</template>
```

将需要测试的代码加入 apps/site/src/App.vue。site 不增加组件目录、自动示例加载、API 或页面布局。若替换了当前 Button / Dropdown 测试控件，同步修改 tests/e2e/playground.spec.ts，里面有针对这些控件的固定断言。

```sh
pnpm --filter @aurorz/ui build
pnpm dev:docs
# 另一个终端：
pnpm dev:site
```

查看 http://localhost:5173/#/components/badge 和 http://localhost:5174/。应用消费的是包 dist，修改库源码后要重新 build；只修改示例 SFC 时支持热更新。

## 8. 更新记录并提交

```sh
pnpm changeset
# 选择 @aurorz/ui → minor，描述新组件给使用者带来的能力。
pnpm format
pnpm check
```

首次检查需要 `pnpm exec playwright install chromium`。本机已有 Chrome 可用 `PLAYWRIGHT_CHANNEL=chrome pnpm check`。有未完成的其他改动时不要盲目执行全仓 format，改为只格式化本次文件。

完整检查包括源码类型、覆盖率、两个库构建、文档构建、双站浏览器与真实 tgz 消费。通过之后，按 [Git 提交与发布协作流程](../../../docs/development-workflow.md) 暂存、pnpm commit、推送并创建 PR。新增组件不需要在普通功能提交中手改版本号或手写 CHANGELOG。

## 9. 最后自查

- [ ] 源码、根 export、插件注册和公开类型齐全。
- [ ] Vite 入口、package exports、完整样式分段和按需 CSS 生成齐全。
- [ ] 单元测试和必要的浏览器交互通过；外部消费者能导入组件与类型。
- [ ] 文档目录、独立示例、API、完整源码复制齐全。
- [ ] 固定数量断言、组件清单和依赖样式按实际更新。
- [ ] Changeset、相关说明、Git 提交内容均已核对。
