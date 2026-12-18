# 从修改代码到提交、发布的完整操作流程

<!-- cspell:words oneline EPRIVATE -->

本文是仓库日常开发的总入口。新增实现的具体操作见 [组件开发](../packages/ui/docs/development.md)、[工具函数开发](../packages/utils/docs/development.md)。本文不执行任何提交、推送、版本提升或发布。

## 1. 四类操作分别做什么

| 操作       | 命令或入口                    | 结果                                     |
| ---------- | ----------------------------- | ---------------------------------------- |
| 本地开发   | pnpm dev:docs / pnpm dev:site | 启动页面，没有发包                       |
| 本地提交   | git add + pnpm commit         | 生成本地 Git 提交，没有上传              |
| 上传代码   | git push 指定远程与分支       | 把提交上传到目标 Git 仓库，可能触发其 CI |
| 版本和发布 | Changesets、Release workflow  | 计算版本与 CHANGELOG，符合条件时发布 npm |

文档部署 workflow 只发布网页。npm 发布只发布 packages/ui、packages/utils。根 package.json、apps/docs、apps/site 保留 private: true，不发布到 npm。

## 2. 开始前检查仓库和分支

命令均在当前 Auro UI 根目录执行。实际磁盘位置可以移动，不必使用历史文档中的旧目录。

```sh
git status --short
git branch -vv
git remote -v
git log -3 --oneline
```

先确认未提交内容是否属于当前任务，保留他人的暂存和本地修改。下面以 ui 为 scope、Badge 为功能示例：

```sh
# 干净工作区中更新目标远程的主分支。
git fetch origin
git switch master
git pull --ff-only origin master

# 从最新主分支开始一项独立工作。
git switch -c feat/badge
```

若 origin 指向 Gitee，这里更新的是 Gitee；要以 GitHub 为开发主仓，则先用实际 GitHub remote 替换命令中的 origin。远程分叉时先检查双方提交，不要强制推送或直接合并无关历史。

若希望 GitHub 自动拉取 Gitee，见 [同步工作流配置](gitee-sync.md)。启用后日常只需推送 Gitee；GitHub 合并的版本 PR 等独立提交，需要先合并回 Gitee，保证后续可以快进同步。

如果当前有未完成修改，不要直接执行切分支、重置或清理命令；先明确改动归属，再选择继续当前分支或妥善保存。本文不要求覆盖工作区。

## 3. 修改内容与文档的对应关系

| 本次修改                        | 实现和配置                                                     | 同步更新的文档 / 示例 / 测试                                                    | Changeset                |
| ------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------- | ------------------------ |
| 新增组件                        | ui/components、根导出、插件、Vite、exports、CSS 分段与生成脚本 | 文档 catalog、组件示例注册、独立 SFC、组件 API、ui README、包消费测试、数量断言 | ui minor 通常适用        |
| 组件修复                        | 对应组件与样式                                                 | 可复现的回归测试；行为变化涉及的 API 和示例；用户可感知的修复描述               | ui patch 通常适用        |
| 新增普通函数                    | utils/core、根 index 导出                                      | 工具 catalog、parameters、完整调用、分类 API、测试、目录数量                    | utils minor 通常适用     |
| 新增浏览器函数 / Hook           | browser / vue 实现及对应导出                                   | 环境要求、参数、返回、清理示例、交互和包消费测试                                | utils minor 通常适用     |
| 删除或重命名 API / 改变返回类型 | 实现、全部导出、消费调用                                       | 全仓搜索旧名，更新 API、示例、测试、迁移说明                                    | 对应包 major 通常适用    |
| 修改已有公开参数、默认值、事件  | 实现及类型                                                     | 属性默认值、事件时机、类型表、独立示例和回归                                    | 按兼容性决定             |
| 新增 / 升级依赖                 | 包自己的 package.json，通过 pnpm 更新锁文件                    | 环境及安装要求、第三方声明解析、外部包消费验证                                  | 影响公开包时需要         |
| 仅修改 5173 文档文字 / 示例     | apps/docs、docs/reference                                      | 复制代码完整性、对应文档构建与交互                                              | 通常不需要               |
| 仅修改 5174 开发测试页          | apps/site/src/App.vue                                          | 若改变固定控件，同步 tests/e2e/playground.spec.ts                               | 通常不需要               |
| 修改构建 / CI / 发布流程        | scripts、configs、.github/workflows                            | 本文、发布手册、部署文档中受影响的步骤                                          | 不改变包产物时通常不需要 |
| 修改端口 / 工程结构             | 应用、根 scripts、Playwright 等                                | README、CONTRIBUTING、architecture、requirements 的当前范围说明和配置测试       | 通常不需要               |

按实际影响更新，不要求每次把全部文档都改一遍。尤其要区分以下文件：

| 文件                                    | 维护内容                                                             |
| --------------------------------------- | -------------------------------------------------------------------- |
| README.md                               | 项目入口、工作区、常用命令和主要能力；数量写死时同步校准             |
| packages/ui/README.md                   | npm 上显示的组件包使用、组件清单和入口                               |
| packages/utils/README.md                | npm 上显示的工具包使用和环境要求                                     |
| apps/docs/src/examples/component-api.ts | 组件属性、事件、插槽、实例方法与数据结构                             |
| apps/docs/src/examples/components/*.vue | 文档中真正运行且可复制的组件调用示例                                 |
| apps/docs/src/examples/utils/           | 工具函数目录、输入交互、可复制代码                                   |
| docs/reference/utils/*.md               | 工具的参数、返回、异常和限制                                         |
| docs/architecture.md                    | 工程结构、边界与技术决策发生变化时更新                               |
| docs/requirements.md                    | 真正变更需求范围时更新顶部修订，不为普通 bug 改需求                  |
| docs/verification.md                    | 重要验收记录；写实际执行、环境、结果、范围和未验证项，不伪造全量通过 |
| docs/releasing.md                       | Gitee、本地 npm 发包、版本通道、认证与恢复                           |
| docs/deployment.md                      | 文档静态构建、托管条件和上线验收                                     |
| CONTRIBUTING.md                         | 开发命令、提交流程和本组指南的入口                                   |
| .changeset/*.md                         | 待发布的用户可见变更，不等于最终 CHANGELOG                           |
| packages/*/CHANGELOG.md                 | Changesets 升版生成，普通功能提交不手动编辑                          |

涉及公开 API 的新增、删除或重命名，可以在 docs 下增加迁移文档并从 README 链接，说明旧调用、新调用和兼容性；不要链接不存在的迁移文件。

## 4. 开发和本地验证

首次安装：

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
```

要求 Node.js 20.19+，建议与 CI 的 Node.js 24 一致；pnpm 版本固定为 10.12.1。Playwright 更新后要重新安装匹配的 Chromium。Linux CI 使用 `pnpm exec playwright install --with-deps chromium`。

两个终端分别启动：

```sh
# 5173：文档、组件 API、源码复制和工具函数。
pnpm dev:docs
```

```sh
# 5174：开发者按需导入、快速验证。
pnpm dev:site
```

pnpm dev 等同于 dev:docs。修改应用 SFC 会热更新；两个应用加载工作区包构建产物，修改库源码后执行 `pnpm build`。仅改单个包可以使用 `pnpm --filter @aurorz/ui build` 或 `pnpm --filter @aurorz/utils build`。不要为了即时效果把文档或 site 改成指向本机绝对源码路径。

先运行与改动相关的测试，再完成全量检查：

```sh
# 示例：只跑工具浏览器测试；按真实改动选择文件。
pnpm exec vitest run packages/utils/tests/browser.test.ts
pnpm typecheck

# 格式检查不会修改文件。
pnpm format:check
pnpm check
```

需要整理格式时，可用 `pnpm exec prettier --write 实际文件路径`；只在所有修改都属于本次任务时执行全仓 `pnpm format`。不应对未知内容批量运行 lint:fix。开发环境已装 Chrome 时：

```sh
# macOS / Linux / Git Bash：
PLAYWRIGHT_CHANNEL=chrome pnpm check
```

```powershell
# PowerShell：
$env:PLAYWRIGHT_CHANNEL = 'chrome'
pnpm check
Remove-Item Env:PLAYWRIGHT_CHANNEL
```

pnpm check 的实际顺序是：格式 → ESLint / Stylelint / CSpell → TypeScript → 单元测试与覆盖率 → ui / utils 构建 → 文档构建 → 两站 Playwright → 外部 tgz 消费。任一步失败要先修复，不能仅运行单元测试就声称 pnpm check 全部通过。

如果无构建产物时类型检查失败、已有 dist 时通过，应修复源码类型映射或导出；不能只靠本地旧产物掩盖 CI 错误。固定数量测试按新功能真实数量更新，不直接删除断言。新实现如未纳入 coverage include，不要把整体百分比解释成该实现已被统计。

## 5. 记录 Changeset

公开包能力或行为变化时运行：

```sh
pnpm changeset
```

向导中：

1. 选择真正受影响的包：@aurorz/ui、@aurorz/utils，必要时两个都选。
2. 选 patch（兼容修复）、minor（兼容新功能）或 major（破坏性变更）。
3. 写使用者能理解的变化、触发场景与结果，不只写“更新”“修复”。
4. 检查生成的 `.changeset/随机名称.md`，把它与实现、测试、相关文档一起提交。

纯文档和开发页修改通常不需要 Changeset。若改 packages 的 API，一般需要；当前 check-changeset 脚本也会检查源码 / manifest 改动是否有发布记录。正常功能分支不执行 `pnpm version:packages`，不手改版本号、不改发布标签。

## 6. 暂存、检查、pnpm commit

以下示例按实际改动选择文件；不要直接复制不存在的文件名：

```sh
git status --short
git diff

# 暂存本次组件修改，或将文件列表替换为实际范围。
git add packages/ui apps/docs/src/examples .changeset
# 还改了其他说明或测试时，明确补充相应文件。
git add docs/verification.md tests/e2e/docs.spec.ts

git diff --cached --stat
git diff --cached
git diff --cached --check

pnpm commit
```

只有确认整个工作区都是本次要提交的内容时，才使用 `git add .`。不要提交 node_modules、dist、coverage、.artifacts、playwright-report、test-results、token 或 .env。pnpm-lock.yaml 应随依赖改动提交，保留工作区根单一锁文件。

pnpm commit 调用 scripts/commit.mjs，再启动 git-cz。当前配置支持：

| 类型     | 何时使用               |
| -------- | ---------------------- |
| feat     | 新组件、新函数、新功能 |
| fix      | 修复已有行为           |
| docs     | 文档说明或示例文字     |
| refactor | 保持对外行为的重构     |
| test     | 测试用例调整           |
| build    | 构建及依赖             |
| ci       | 工作流配置             |
| chore    | 工程维护和版本更新     |
| perf     | 性能改进               |
| revert   | 回退变更               |

scope 从 ui、utils、site、docs、repo、release 中选择。例如新组件选 feat / ui，新增函数选 feat / utils，修复文档选 docs / docs，版本提交选 chore / release。说明应具体，例如“新增徽标组件”。详细说明、破坏性变更、关联 issue 按实际填写；破坏性变更同时在 Changeset 和迁移说明中记录。

提交 Hook 的实际执行：

- pre-commit：lint-staged 对暂存的 TS / JS / Vue 做 ESLint，对 CSS / Less / Vue 做 Stylelint，并按文件类型做 Prettier / CSpell。自动修正可能改变暂存内容。
- commit-msg：Commitlint 检查最终提交消息。
- 任一步失败则先修复，再重新暂存并 `pnpm commit`。不能用 --no-verify 或 HUSKY=0 当作正常提交流程。

Hook 只检查暂存文件，不替代 pnpm check。首次提交无 HEAD 的兼容由项目脚本处理，不直接运行 git-cz。想仅预览向导结果可使用 `pnpm commit --dry-run`，它不会创建提交。

提交成功后：

```sh
git status --short
git log -1 --oneline
```

如果 Hook 修改了源码或产生了未提交内容，核对后重新检查，不要假定提交前后的内容完全相同。

## 7. 推送到正确的平台

先检查实际 remote。当前项目 origin 指向 Gitee，推送 origin 不会直接触发 GitHub Actions。

```sh
git remote -v
git push -u origin feat/badge
```

上面把功能分支推到 origin。在 Gitee 创建目标 master 的合并请求；如果在 GitHub 协作，还需要将同一分支推送到 GitHub，除非你已经配置并确认了镜像同步。

仅在尚无 github 这个 remote 时添加一次：

```sh
git remote add github https://github.com/wenwenalwaysoccupied/auro-ui.git
```

如果 remote 已有且正确，不重复添加；若地址需要修改，先核对再 set-url。然后：

```sh
git push -u github feat/badge
```

在 GitHub 创建目标 master 的 PR。PR 描述包含问题、最终行为、涉及的包和文档、执行过的检查及兼容性。标题遵守 Commitlint，如 `feat(ui): 新增徽标组件`。不要把网站地址、npm 包版本与 Git 分支名混为一谈。

如果项目约定直接向 master 提交，先完成同样的检查与 Changeset，再推送实际目标的 master；推送可能自动触发部署和 Release，先核对内容。不要用空提交掩盖失败，也不要在共享分支上强推。

被拒绝为 non-fast-forward 时，先 fetch，查看本地 / 远程差异，在干净工作区按团队策略 rebase 或合并，解决冲突并重新验证后再推送。不要用 force 覆盖远程更新。

## 8. 推送后检查什么

GitHub 的现有工作流用途：

| 文件                               | 触发                      | 成功意味着什么                                |
| ---------------------------------- | ------------------------- | --------------------------------------------- |
| .github/workflows/ci.yml           | PR，或 master / next push | Quality 的检查全部通过                        |
| .github/workflows/deploy-pages.yml | master push 或手动        | 文档构建并部署到 GitHub Pages                 |
| .github/workflows/release.yml      | master / next push 或手动 | 检查通过后，Changesets 创建版本 PR 或执行发包 |

Gitee 不直接执行 GitHub Actions。不能只看本地或某一个 workflow 的绿色状态就认为全部完成；点开失败 job 的具体 step 和原始报错。

Release 创建版本 PR 的前提：RELEASE_PR_TOKEN 是具有仓库 Contents / Pull requests 写权限的 GitHub PAT 或 App token；仓库 / 组织允许 Actions 创建 PR。当前 workflow 使用 npm environment，检查其审批和 secret 作用域。GitHub 凭据不是 NPM_TOKEN。

npm 发包的前提：两个包配置真实 Trusted Publisher，绑定实际 GitHub owner / 仓库、release.yml、npm environment；OIDC 需要 workflow 的 id-token: write。仅设置 NPM_CONFIG_PROVENANCE 不等于获得 npm 发布权限。

正常 Changesets 发布顺序：

1. 功能 PR 带 Changeset 合并。
2. Release 检查通过，创建 / 更新版本 PR。
3. 检查版本 PR 内 package.json、CHANGELOG、依赖及版本通道，等待 Quality 通过。
4. 合并版本 PR 后，Release 对未发布的版本执行发布。
5. 查询 npm 精确版本、dist-tags，并用独立项目安装验证。
6. 查看文档部署任务及公网地址，确认资源、交互、API 和示例。

当前 master 的 release:publish 脚本拒绝任何带预发布标识的版本；next 的 release:next 要求两个包都处于预发布状态并发布到 next 标签。当前源码仍是 beta 基线时，不要直接期待 master 正式发布成功。Changesets 的 next 预发布模式和稳定版收敛详见 [发布维护手册](releasing.md)。创建版本 PR 成功不等于 npm 发布完成。

## 9. 版本提交与普通提交的区别

| 功能提交维护者做                 | 版本发布阶段做                     |
| -------------------------------- | ---------------------------------- |
| 实现、测试、示例、API 文档       | Changesets 消费发布记录            |
| 新建 Changeset                   | 自动计算 package 版本和 CHANGELOG  |
| pnpm check                       | 对最终版本提交再次检查             |
| git add → pnpm commit → git push | 合并版本 PR，CI 发包并创建版本记录 |

一般不要在本地再次升版与 CI 版本 PR 并行。确实选择本地发布时，按 releasing.md 的完整流程人工执行并记录，不将本地命令和 CI 重复发布同一版本。根目录禁止直接 npm publish，不删除 private 来绕过 EPRIVATE。

## 10. 一次任务的交付清单

- [ ] 核对分支、远程和原有改动，明确修改范围。
- [ ] 实现、公开导出、类型、构建、按需样式 / 依赖齐全。
- [ ] 组件或函数文档、API、完整调用代码与当前行为一致。
- [ ] 更新受影响的数量断言、README 和迁移说明。
- [ ] 相关测试通过，完成 pnpm check；验收记录只写真实结果。
- [ ] 公开包变化有对应 Changeset；普通功能提交没有手改发布版本。
- [ ] 检查 git diff 和暂存区，通过 pnpm commit 正常提交。
- [ ] 推送正确远程和分支，PR 标题与说明完整。
- [ ] 查看 Quality、文档部署、Release 的实际结果，分别处理失败。
- [ ] 确认线上文档与 npm 包版本；未完成的远程配置如实记录。
