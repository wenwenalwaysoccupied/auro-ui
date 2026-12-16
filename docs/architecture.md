# Auro UI 工程决策与验收状态

## 实施决策

- 新目录 Auro UI，原 vuecom 目录保持不动；新 Git 仓库使用 master，未配置 remote、未创建提交。
- 品牌 Auro UI；公开包 @aurorz/ui、@aurorz/utils。起始源码基线 1.0.0-beta.0，未真实发布。
- 保留 Vue 3，组件使用 TypeScript render 函数；site 使用 Vue SFC。
- ui、utils 均使用 Vite 库模式与 tsc 声明输出；评估后暂不使用要求更高 Node 版本的 tsdown，减少首期构建链路差异。
- Node 20.19+ 可本地开发，推荐 Node 24，pnpm 10.12.1 固定；使用 Vite 6。
- 不引入 Ant Design Vue、Axios、Lodash。组件由自有基础能力重写，请求由应用提供。
- utils 主入口无依赖；Vue 仅为可选 peer，vue 子路径使用 Vue。ui 以 Vue 为必需 peer 并外置。
- apps/site 仅用于本地开发，只有 dev 命令，不构建或部署公开站点。不再维护独立 docs 应用或站点部署。
- site 是最小的组件验证页，App.vue 默认只按需导入 Button 和 Dropdown 及各自样式；需要测试其他组件时手动添加，无选择器、自动示例加载或页面布局样式。
- Input 处理组合输入与只读状态；弹窗通过独立层管理模块维护焦点与滚动锁；查询表格先排序再分页，远程模式通过事件交由应用请求；轮播独立管理各暂停原因。
- 移除原有示例目录和注册表，组件测试直接写在 apps/site/src/App.vue。
- site 通过 pnpm workspace 依赖加载公开包 dist，不设置源码别名；pnpm dev 先构建库。源码单元测试保留别名，浏览器测试和仓库外消费测试检查产物。
- 稳定公共 API 与旧 API 有明确差异，以迁移表为准；实验代码和重型业务协议延期，不描述为已迁移。

## 样式与发布

- 全量 CSS 和单组件 CSS 并存，组件子路径样式引入 tokens 与组合依赖，不引入全局 reset。
- ESM/CJS 分别提供 .d.ts / .d.cts。Vue 不打入产物，运行时无 import 时的 document 操作。
- GitHub Actions 提供质量、版本与 next 配置。没有已建立的外部仓库、npm 信任关系，远程链路待真实配置后验收。
- CI 发布对已校验 dist 执行 Changesets publish。版本号从包 manifest 生成构建常量，不另行手写维护。

## 仍需外部配置的项目

- GitHub 仓库归属与 remote；若继续 Gitee 主仓，需要对应 CI 平台实现。
- 保护分支与 Actions 权限；npm scope 权限与 Trusted Publisher。
- 初始 beta 发布、next 到稳定版收敛、两个包部分失败恢复首次真实演练。

以上事项不能由本地构建结果证明完成，README 与发布手册明确保留状态。
