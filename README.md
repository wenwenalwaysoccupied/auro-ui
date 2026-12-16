# Auro UI

面向 Vue 3 的组件与实用工具集。使用 pnpm Monorepo 管理组件库、工具包和本地演示场。

## 快速体验

要求 Node.js 20.19+（CI：24）和 pnpm 10.12.1。

```sh
pnpm install
pnpm dev         # http://localhost:5173
```

`pnpm dev` 先构建工作区包，再启动本地组件测试页。页面直接在 `apps/site/src/App.vue` 按需导入 Button 和 Dropdown 及各自样式，无选择器和页面布局样式；site 通过 pnpm workspace 依赖加载 `@aurorz/ui` 的真实构建产物。修改组件库源码后执行 `pnpm --filter @aurorz/ui build` 更新产物，示例文件本身支持热更新。

## 工作区

| 目录           | 名称            | 用途                                       |
| -------------- | --------------- | ------------------------------------------ |
| packages/ui    | @aurorz/ui      | Vue 组件、组件 hooks、指令与样式；公开包   |
| packages/utils | @aurorz/utils   | 纯函数、浏览器工具、Vue hooks；公开包      |
| apps/site      | Auro Playground | 仅本地组件验证，直接编辑 src/App.vue；私有 |

```ts
import { Button, HeaderMenu } from '@aurorz/ui';
import '@aurorz/ui/style.css';
import { formatDate, unique } from '@aurorz/utils';
import { createStorage } from '@aurorz/utils/browser';
import { useMouse } from '@aurorz/utils/vue';
```

默认组件注册前缀为 `au-`。浏览器工具与 Vue 工具有独立入口；纯函数导入不加载 Vue 或 DOM。支持 ESM/CJS、对应类型声明、组件子路径与按需样式。

## 常用组件

组件库提供以下常用组件。site 默认只引入 Button 和 Dropdown；测试其他组件时，在 `apps/site/src/App.vue` 中添加对应组件及样式即可。

| 组件                     | 常用能力                                   |
| ------------------------ | ------------------------------------------ |
| Select                   | 下拉单选、多选、搜索、清空、禁用项         |
| Dropdown                 | 下拉操作菜单、禁用、分隔、危险项、键盘导航 |
| Radio / RadioGroup       | 独立单选框、单选组、原生键盘操作           |
| Checkbox / CheckboxGroup | 多选、全选、半选、数量限制                 |
| Tree                     | 展开、选中、父子关联勾选、独立勾选、搜索   |
| Transfer                 | 双向移动、两侧搜索、全选、禁用项           |
| Alert                    | 信息、成功、警告、错误提示及关闭事件       |
| Switch                   | 状态文字、禁用、异步加载                   |

原有 Button、Input、Icon、Space、Layout、HeaderMenu、Menu、Table、QueryTable、Tag、Carousel、Scrollbar、Modal、Login 和 VerificationCode 继续保留。新组件均支持根入口和组件子路径；Tree 与 Transfer 的独立样式会自动包含其依赖组件样式。

## 构建和验证

```sh
pnpm build            # 两个库，无交互、无发布
pnpm lint
pnpm typecheck
pnpm test:coverage
pnpm exec playwright install chromium
pnpm test:e2e
pnpm check:package    # 安装真实 tgz 到仓库外，验证消费行为
pnpm check           # 全量质量门禁
```

如果使用已安装的 Chrome 验证浏览器测试，可运行 `PLAYWRIGHT_CHANNEL=chrome pnpm test:e2e`。CI 安装固定的 Playwright Chromium。

## 提交与发布

```sh
pnpm commit
pnpm changeset
```

Husky 执行暂存文件检查与 Commitlint；ESLint、Stylelint、CSpell 和 Prettier 统一规范。Changesets 维护独立版本和更新日志，版本 PR 合并后由 CI 发布。build/install/dev 不触发发布。

当前为 **1.0.0-beta.0 本地基线**，未执行 npm 发布或外部部署。GitHub Actions 配置需绑定真实仓库、npm Trusted Publisher；完整步骤见 [发布维护手册](docs/releasing.md)。

## 迁移与工程说明

- [工程决策和任务状态](docs/architecture.md)
- [原需求文档](docs/requirements.md)
- [贡献指南](CONTRIBUTING.md)
- [发布维护手册](docs/releasing.md)

MIT © aurorz
