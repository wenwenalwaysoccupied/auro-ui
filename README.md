# Auro UI

面向 Vue 3 的组件与实用工具集。使用 pnpm Monorepo 管理组件库、工具包和本地演示场。

## 快速体验

要求 Node.js 20.19+（CI：24）和 pnpm 10.12.1。

```sh
pnpm install
pnpm dev         # 文档演示：http://localhost:5173
pnpm dev:docs    # 同上
# 另开一个终端
pnpm dev:site    # 开发者 site：http://localhost:5174
```

`pnpm dev` / `pnpm dev:docs` 先构建工作区包，再启动 5173 文档演示站，包含概览、组件示例与 API、工具函数及完整可复制代码。`pnpm dev:site` 启动 5174 开发者测试页，在 `apps/site/src/App.vue` 手动按需导入组件及样式，不添加侧边栏和页面布局。两者通过 pnpm workspace 包入口消费构建产物；修改库源码后执行 `pnpm build` 更新产物，页面文件支持热更新。

## 工作区

| 目录                   | 名称          | 用途                                        |
| ---------------------- | ------------- | ------------------------------------------- |
| packages/ui            | @aurorz/ui    | Vue 组件、组件 hooks、指令与样式；公开包    |
| packages/utils         | @aurorz/utils | 纯函数、浏览器工具、Vue hooks；公开包       |
| apps/docs              | @auro/docs    | 5173 文档演示：组件、API 与工具函数；私有   |
| apps/site              | @auro/site    | 5174 开发者测试：直接编辑 src/App.vue；私有 |
| apps/docs/src/examples | 文档示例      | 独立组件示例、API 数据与工具函数演示        |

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

| 组件                     | 常用能力                                     |
| ------------------------ | -------------------------------------------- |
| Select                   | 下拉单选、多选、搜索、清空、禁用项           |
| Dropdown                 | 下拉操作菜单、禁用、分隔、危险项、键盘导航   |
| Radio / RadioGroup       | 独立单选框、单选组、原生键盘操作             |
| Checkbox / CheckboxGroup | 多选、全选、半选、数量限制                   |
| Tree                     | 展开、选中、父子关联勾选、独立勾选、搜索     |
| Transfer                 | 双向移动、两侧搜索、全选、禁用项             |
| Alert                    | 信息、成功、警告、错误提示及关闭事件         |
| Switch                   | 状态文字、禁用、异步加载                     |
| InlineEdit               | 行内修改、校验、异步保存和失败重试           |
| FileReceiver             | 选择、拖入、粘贴文件，上传、取消和重试       |
| UndoAction               | 倒计时后执行操作，期间可撤销                 |
| DateRangePicker          | 快捷日期范围、文字输入、起止日期预览和确认   |
| CreatableSelect          | 搜索、创建选项、异步重试和自动选中           |
| Pagination               | 页码、总数、跳页和简洁模式                   |
| Breadcrumb               | 页面层级导航、链接和自定义内容               |
| Collapse                 | 多项展开、手风琴和内容保留                   |
| Segmented                | 分段单选、图标、禁用项和键盘切换             |
| Textarea                 | 多行输入、自动增高、字数统计和长度限制       |
| CopyButton               | 复制文本、成功反馈和失败提示                 |
| BatchInput               | 粘贴拆分、去重、格式校验、逐项编辑和数量限制 |

原有 Button、Input、Icon、Space、Layout、HeaderMenu、Menu、Table、QueryTable、Tag、Carousel、Scrollbar、Modal、Login 和 VerificationCode 继续保留。新组件均支持根入口和组件子路径；Tree 与 Transfer 的独立样式会自动包含其依赖组件样式。

## 构建和验证

```sh
pnpm build            # 两个库，无交互、无发布
pnpm build:docs       # 构建文档演示站
pnpm lint
pnpm typecheck
pnpm test:coverage
pnpm exec playwright install chromium
pnpm test:e2e
pnpm check:package    # 安装真实 tgz 到仓库外，验证消费行为
pnpm check           # 全量质量门禁
```

首次运行 `pnpm check`，或更新 Playwright 后，先执行 `pnpm exec playwright install chromium`，安装与当前依赖版本匹配的浏览器。`pnpm install` 不会自动安装浏览器；如果出现 `Executable doesn't exist`，需要补装后重新检查。

本地已安装 Chrome 时，也可以直接执行 `PLAYWRIGHT_CHANNEL=chrome pnpm check` 完成全量检查，或执行 `PLAYWRIGHT_CHANNEL=chrome pnpm test:e2e` 单独验证浏览器测试。CI 使用 `pnpm exec playwright install --with-deps chromium` 安装匹配的浏览器和系统依赖。

## 提交与发布

开发与维护的详细步骤：

- [如何新增组件、接入导出和文档](packages/ui/docs/development.md)
- [如何新增函数、接入示例和 API](packages/utils/docs/development.md)
- [完整操作清单：文档同步、验证、Git 提交与发布](docs/development-workflow.md)
- [GitHub 自动拉取 Gitee：配置与排错](docs/gitee-sync.md)

```sh
pnpm commit
pnpm changeset
```

Husky 执行暂存文件检查与 Commitlint；ESLint、Stylelint、CSpell 和 Prettier 统一规范。Changesets 根据变更记录计算独立版本和更新日志；Gitee 流程提交升版结果后，在本地或配置好的发布流水线发包。build/install/dev 不触发发布。

当前源码版本为 **1.0.0-beta.0**，origin 已配置为 Gitee 仓库。首次推送、npm 登录、beta / 正式版发布、后续升版和 Gitee 流水线任务命令见 [Gitee 代码推送与 npm 发布流程](docs/releasing.md)。现有 GitHub Actions 配置不会在 Gitee 自动执行；远程发布流水线仍需在实际平台配置。

MIT © aurorz
