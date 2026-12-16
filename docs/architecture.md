# Auro UI 工程决策与验收状态

## 实施决策

- Git 仓库使用 master，已有首次提交，origin 为 https://gitee.com/w1-1/auro-ui.git。
- 品牌 Auro UI；公开包 @aurorz/ui、@aurorz/utils。起始源码基线 1.0.0-beta.0，未真实发布。
- 保留 Vue 3，组件使用 TypeScript render 函数；site 使用 Vue SFC。
- ui、utils 均使用 Vite 库模式与 tsc 声明输出；评估后暂不使用要求更高 Node 版本的 tsdown，减少首期构建链路差异。
- Node 20.19+ 可本地开发，推荐 Node 24，pnpm 10.12.1 固定；使用 Vite 6。
- 不引入 Ant Design Vue、Axios、Lodash。组件由自有基础能力重写，请求由应用提供。
- utils 主入口无依赖；Vue 仅为可选 peer，vue 子路径使用 Vue。ui 以 Vue 为必需 peer 并外置。
- apps/docs 是 5173 文档演示站，提供概览、组件示例与 API、工具函数；pnpm dev / pnpm dev:docs 启动，pnpm build:docs 构建静态文件。
- apps/site 是 5174 开发者测试页，只有 dev 命令，专用于本地按需导入和组件验证。
- site 是最小的组件验证页，App.vue 默认只按需导入 Button 和 Dropdown 及各自样式；需要测试其他组件时手动添加，无选择器、自动示例加载或页面布局样式。
- Input 处理组合输入与只读状态；弹窗通过独立层管理模块维护焦点与滚动锁；查询表格先排序再分页，远程模式通过事件交由应用请求；轮播独立管理各暂停原因。
- 文档示例和 API 保存在 apps/docs/src/examples，恢复 23 组组件的 69 份独立 SFC；开发者测试仍直接写在 apps/site/src/App.vue。
- site 通过 pnpm workspace 依赖加载公开包 dist，不设置源码别名；两个启动入口均先构建库。源码单元测试保留别名，浏览器测试和仓库外消费测试检查产物。
- 稳定公共 API 与旧 API 有明确差异，以迁移表为准；实验代码和重型业务协议延期，不描述为已迁移。

## 样式与发布

- 全量 CSS 和单组件 CSS 并存，组件子路径样式引入 tokens 与组合依赖，不引入全局 reset。
- ESM/CJS 分别提供 .d.ts / .d.cts。Vue 不打入产物，运行时无 import 时的 document 操作。
- 保留 GitHub Actions 质量、版本与 next 配置，但它们不在 Gitee 执行。Gitee 推送、Changesets 升版和发布任务命令见 [发布流程](releasing.md)；远程 CI 与 npm 身份仍待实际配置和验收。
- CI 发布对已校验 dist 执行 Changesets publish。版本号从包 manifest 生成构建常量，不另行手写维护。

## 仍需外部配置的项目

- Gitee 流水线执行资源、触发条件、审批与发布并发限制。
- 保护分支与标签写入权限；npm scope 权限与发布身份。
- 初始 beta 发布、next 到稳定版收敛、两个包部分失败恢复首次真实演练。

以上事项不能由本地构建结果证明完成，README 与发布手册明确保留状态。
