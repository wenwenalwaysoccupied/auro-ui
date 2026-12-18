# 参与贡献

## 完整操作指南

按本次任务选择对应指南，文件清单、实现示例、文档同步位置和检查命令都已逐项列出：

- [新增组件：实现、导出、样式、示例、API 与包验证](packages/ui/docs/development.md)
- [新增函数：入口选择、参数交互、完整调用与测试](packages/utils/docs/development.md)
- [完整协作流程：改哪些文档、Changeset、pnpm commit、双远程推送与发布](docs/development-workflow.md)

## 开发命令

```sh
pnpm install
pnpm dev:docs  # 5173 文档演示
pnpm dev:site  # 5174 开发者测试
pnpm lint
pnpm typecheck
pnpm test
pnpm test:coverage
pnpm exec playwright install chromium
pnpm test:e2e
pnpm check
```

包 build 不发包、不询问版本。全量 `check` 覆盖格式、代码、样式、拼写、类型、覆盖率、库构建、浏览器交互与打包消费验证。

## 提交

先核对并暂存本次文件，再使用 `pnpm commit` 进入 git-cz。支持 scope：ui、utils、site、docs、repo、release。完整顺序是 git diff → git add → git diff --cached → pnpm commit → git push；Changeset 随公开包改动一起提交。

首次提交也使用相同命令，先执行 `git add .`。提交入口会检查暂存内容，再启动向导，兼容尚无 HEAD 的新仓库。可使用 `pnpm commit --dry-run` 预览消息而不创建提交。

pre-commit 使用 lint-staged 检查暂存文件；commit-msg 使用 Commitlint。CI 重新执行全量检查，不依赖本地 hook。对外能力变更需要通过 `pnpm changeset` 记录发布意图。

## 文档与开发者测试页

pnpm dev 或 pnpm dev:docs 启动 5173 文档演示站，文档组件示例集中在 apps/docs/src/examples/components，API 在 apps/docs/src/examples/component-api.ts，工具函数示例在 apps/docs/src/examples/utils。源码展示读取实际渲染的同一 SFC。pnpm build:docs 生成文档静态产物。

5174 site 面向开发者：

直接编辑 apps/site/src/App.vue，按需导入要测试的组件和对应样式。默认只放 Button 和 Dropdown，无自动示例加载、选择器或页面布局样式。pnpm dev:site 先构建包再启动 5174 页面；site 从 pnpm workspace 包入口加载产物，不配置源码别名，也不承载文档页面。修改库源码后运行 pnpm --filter @aurorz/ui build 更新产物；单元测试验证源码行为，浏览器测试检查当前 site 的包导入与交互。

## 覆盖率

当前覆盖率以 vitest.config.ts 的 include 为准：统计 utils/core、列出的组件与 ui/internal 模块，门禁为语句/函数/行 80%、分支 70%。browser / vue 工具及未列入的组件不自动纳入统计，不能将已有测试或整体百分比描述为所有代码均已达到门禁。
