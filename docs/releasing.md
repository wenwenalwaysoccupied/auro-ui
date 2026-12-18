# Gitee 代码推送与 npm 发布流程

<!-- cspell:words wenwen refspec oneline mktemp npmjs USERCONFIG EPRIVATE -->

本文针对当前 Auro UI 项目：代码托管在 Gitee，组件和工具包发布到 npm，5173 为文档演示站，5174 site 只用于本地开发。Gitee 不负责存放 npm 包，也不需要将 site 部署到 Gitee Pages。

日常开发、文档同步、pnpm commit、GitHub / Gitee 双远程和 GitHub Release 前置设置，另见 [完整开发与提交流程](development-workflow.md)。本文中的 Gitee / 本地发包流程与 GitHub 自动发布应选择一种执行，避免同一版本重复操作。

需要日常只推送 Gitee、由 GitHub 定时拉取时，按 [GitHub 自动拉取 Gitee](gitee-sync.md) 配置同步工作流。同步使用 GitHub Token，可触发现有 CI、Release 和文档部署；GitHub 合并的版本提交需及时合并回 Gitee。

## 1. 当前配置

| 项目                 | 当前值                                                |
| -------------------- | ----------------------------------------------------- |
| 项目目录             | `/Users/wenwen/张/组件库和工具包/组件库/Auro UI`      |
| Gitee 仓库           | <https://gitee.com/w1-1/auro-ui.git>                  |
| 默认分支             | `master`                                              |
| 组件包               | `@aurorz/ui`                                          |
| 工具包               | `@aurorz/utils`                                       |
| 两个包的当前源码版本 | `1.0.0-beta.0`                                        |
| 私有工作区           | 根目录、`apps/docs` 和 `apps/site`，不发布            |
| 开发环境             | Node.js 20.19+；建议统一使用 Node.js 24，pnpm 10.12.1 |

本次检查时，origin 已配置为上述 Gitee 地址，本地已有首次提交。以下命令均在项目根目录执行；远程是否已有代码、npm 包名是否可用和账号权限，需要实际登录后确认。

现有 `.github/workflows` 是 GitHub Actions 配置，Gitee 不会直接执行它们。`pnpm release:publish`、`pnpm release:next` 也检查 GitHub 环境变量，因此本文在本地或 Gitee 中直接调用 Changesets CLI。不要伪造 `GITHUB_REF` 绕过限制。

根目录 package.json 必须保留 `"private": true`。不要在根目录直接运行 `npm publish`：它会尝试发布 `auro-workspace@0.0.0`，而本项目实际需要发布的是 packages/ui 和 packages/utils。下面的 Changesets 发布命令会选择公开子包，跳过私有工作区。

## 2. 推送代码到 Gitee

### 已配置 origin 的当前项目

```sh
cd '/Users/wenwen/张/组件库和工具包/组件库/Auro UI'

git remote -v
git status
git diff

# 确认待提交文件后暂存；已有提交但没有新改动时，跳过提交步骤。
git add .
git diff --cached --stat
pnpm commit

git push -u origin master
```

`pnpm commit` 是本项目的提交入口，执行 package.json 中的 `node scripts/commit.mjs`，再启动 git-cz 向导。根据本次改动选择 type、scope 并填写说明；例如工程维护选 chore / repo，文档修改选 docs / docs。后面的详细说明、破坏性变更和关联 issue 没有内容时可以留空。

提交时 Husky 会先执行 lint-staged，再由 Commitlint 检查提交消息；任一步失败都应先修复，再重新运行 `pnpm commit`。成功后执行 `git push` 才会上传到 Gitee，`pnpm commit` 本身只创建本地提交。

当前项目不需要再次执行 `git init` 或 `git remote add origin`。若将来在新目录初始化仓库，首次提交完成后再推送；若已有 origin 但地址错误，使用：

```sh
git remote set-url origin https://gitee.com/w1-1/auro-ui.git
```

HTTPS 推送按 Gitee 的认证提示完成登录；Git 凭据与 npm 登录相互独立。不要将密码或访问令牌写进 remote URL。

### 提交流程验证记录

已将项目真实的 package.json、scripts/commit.mjs、git-cz 配置、Husky、Commitlint、格式和拼写配置复制到临时 Git 仓库，使用 `pnpm commit` 的非交互参数实际验证：

- 首次提交前没有暂存文件时拒绝提交；暂存后可创建首次提交，不再出现 HEAD 不存在的问题。
- dry-run 只预览消息，不创建提交或改变暂存区。
- pre-commit 实际执行 lint-staged、Prettier 与 CSpell；commit-msg 拒绝非法 scope，合法消息可完成提交。
- 已有 HEAD 的后续提交通过；配置中的 10 个 type 均可生成消息，无 `types[type]` 异常。
- 向本地 bare 测试远程执行 `git push -u origin master` 成功，远程提交与本地 HEAD 一致。

以上验证未改动当前项目的 Git 提交或暂存区。Gitee 的联网认证、实际远程推送与 npm 发布未执行，不属于已验证范围。

### 推送被拒绝时

- `remote origin already exists`：先运行 `git remote -v`；需要改地址时用上面的 `set-url`。
- `src refspec master does not match any` 或没有 HEAD：检查当前分支和首次提交是否存在，执行 `git branch --show-current`、`git log -1`。新仓库先执行 `git add .`、`pnpm commit`，再推送。
- `non-fast-forward`：先 `git fetch origin`，再用 `git log --oneline --graph --all` 查看双方提交。共同历史上的更新可在干净工作区执行 `git pull --rebase origin master`，处理冲突后再推送。若远程初始化了独立 README 而历史无关，先确认合并方式，避免直接强制推送覆盖远程代码。
- 提交向导提示 `types[type]`：确认使用当前项目的 `pnpm commit` 入口，以及根目录 changelog.config.cjs 的完整类型配置。首次提交的 HEAD 兼容也由 scripts/commit.mjs 处理，不要改为直接调用 git-cz。

## 3. 首次发布前准备

### 安装依赖并完成检查

```sh
pnpm --version
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
pnpm check
```

pnpm 应为 10.12.1；需要安装时可执行 `npm install --global pnpm@10.12.1`。Linux CI 使用 `pnpm exec playwright install --with-deps chromium`，执行环境需要具备安装浏览器系统依赖的权限。

`pnpm check` 包含格式、lint、拼写、类型、覆盖率、包构建、浏览器测试和真实 tgz 消费验证。通过后，两个包的 dist 已生成。不要用 `--no-verify` 跳过提交检查，也不要把 `node_modules`、dist 或本地密钥加入 Git。

### 登录 npm 并确认包名

```sh
npm login --registry=https://registry.npmjs.org/
npm whoami --registry=https://registry.npmjs.org/

npm view @aurorz/ui versions --json --registry=https://registry.npmjs.org/
npm view @aurorz/utils versions --json --registry=https://registry.npmjs.org/
```

需要拥有 `aurorz` 用户 scope，或具有 `aurorz` 组织的包发布权限。Gitee 用户名是 `w1-1`，不代表自动拥有 npm 的 `@aurorz` scope。

`npm view` 返回 E404 可能表示包尚未创建，也可能与访问权限有关；它不能证明你拥有包名。E401、E403 或网络错误需要单独解决。若实际 npm scope 不是 `aurorz`，先统一修改包名、导入路径及 Changesets 记录，再构建验证，不能只改发布命令。

登录与发布按 npm 提示完成浏览器认证和双因素验证。发布目标使用 npm 官方 registry，不使用下载镜像地址。

## 4. 首次发布当前 beta 版本

两个包当前都是 `1.0.0-beta.0`，首次可以直接发布这个基线，不必先执行升版。先确认该版本尚未发布，并确认需要发布的代码已提交和推送；若已有相同版本，转到后续版本流程。

在执行发布的同一工作区运行 `pnpm check`。检查后若又修改了源码或版本号，需要重新检查。

```sh
# 本节会真实向 npm 发布两个包。
# next 是 npm 的分发标签，避免把 beta 设置成默认 latest。
NPM_CONFIG_REGISTRY=https://registry.npmjs.org/ NPM_CONFIG_PROVENANCE=false pnpm exec changeset publish --tag next
```

Changesets 按各包 package.json 的版本发布，跳过私有根工作区和 site，并为本次新发布的包创建本地 Git 标签。已有版本不会被覆盖。

本地和本文的 Gitee 令牌发布不启用 provenance；不要照搬 GitHub OIDC 发布所使用的 `NPM_CONFIG_PROVENANCE=true`。

发布后核对远程版本：

```sh
npm view @aurorz/ui@next version --registry=https://registry.npmjs.org/
npm view @aurorz/utils@next version --registry=https://registry.npmjs.org/
npm view @aurorz/ui dist-tags --json --registry=https://registry.npmjs.org/
npm view @aurorz/utils dist-tags --json --registry=https://registry.npmjs.org/

git tag --list
```

确认新生成的包标签与实际 npm 版本一致后，只推送对应标签。首次基线的标签是：

```sh
git push origin '@aurorz/ui@1.0.0-beta.0' '@aurorz/utils@1.0.0-beta.0'
```

若 CLI 没有生成预期标签，先查看发布输出并核实版本，不要直接创建标签假定发布成功。Gitee 的 Release 页面可以补充说明，但创建 Gitee Release 本身不会发布 npm 包。

用户安装：

```sh
pnpm add @aurorz/ui@next vue@^3.5.0
pnpm add @aurorz/utils@next
```

## 5. 后续自动计算版本

Changesets 根据每次提交的变更记录计算版本和 CHANGELOG；它不会仅根据 commit 消息自动升版。文档、site 等未改变公开包能力的修改通常不需要 Changeset。

### 记录业务改动

```sh
pnpm changeset
```

按提示选择 `@aurorz/ui` 或 `@aurorz/utils`，以及版本级别：

| 级别  | 用途              |
| ----- | ----------------- |
| patch | 兼容的修复        |
| minor | 兼容的新功能      |
| major | 不兼容的 API 变更 |

将生成的 `.changeset/*.md` 与代码一起提交并推送。两个包独立版本，只选择本次实际变化的包。

### 继续发布预览版本

首次进入由 Changesets 管理的 next 预发布周期时执行：

```sh
pnpm changeset pre enter next
```

同一周期内不要重复进入；`.changeset/pre.json` 用于记录状态，应随版本变更提交。之后每次需要发布时执行：

```sh
pnpm version:packages
pnpm install --lockfile-only
pnpm exec prettier --write .changeset packages/ui/package.json packages/utils/package.json 'packages/*/CHANGELOG.md' pnpm-lock.yaml

git diff
pnpm check

git add .
pnpm commit
git push origin master

NPM_CONFIG_REGISTRY=https://registry.npmjs.org/ NPM_CONFIG_PROVENANCE=false pnpm exec changeset publish --tag next
```

版本提交在向导中选择 chore / release，并填写本次发布说明。本仓库当前已有待消费的初始 Changeset，升版时会一并计算；以命令输出和 package.json 为准，不要预先假定一定是 `beta.1` 或 `next.1`。确认版本仍带预发布标识后才发布到 next。发布后核对 npm 版本，再推送本次生成的相应包标签。

### 发布正式版

如果正在 next 预发布周期内，先退出，再计算稳定版本：

```sh
pnpm changeset pre exit
pnpm version:packages
```

如果从未进入 Changesets 预发布模式，例如只按第 4 节发布过原始 beta 基线，则不执行 `pre exit`，直接运行 `pnpm version:packages` 消费待发布记录。

核对两个包的版本均不包含 `-beta`、`-next` 等预发布部分，再执行：

```sh
pnpm install --lockfile-only
pnpm exec prettier --write .changeset packages/ui/package.json packages/utils/package.json 'packages/*/CHANGELOG.md' pnpm-lock.yaml
pnpm check

git add .
pnpm commit
git push origin master

NPM_CONFIG_REGISTRY=https://registry.npmjs.org/ NPM_CONFIG_PROVENANCE=false pnpm exec changeset publish --tag latest
```

版本提交在向导中选择 chore / release。发布成功后核对 `npm view @aurorz/ui@latest version` 和 utils 的版本，并推送相应包标签。稳定周期内后续继续使用「记录 Changeset → version:packages → 检查 → git add . → pnpm commit → git push → 发布」流程；不需要再调用 `pre enter` 或 `pre exit`。

正式版安装不需要标签：

```sh
pnpm add @aurorz/ui vue@^3.5.0
pnpm add @aurorz/utils
```

## 6. 在 Gitee 中运行流水线

推送到 Gitee 不会自动启用 CI。需要在实际账号可用的 Gitee Go 或所接入的 Jenkins 等平台创建流水线、关联仓库和执行资源；菜单、额度及可用执行环境以账号界面为准。下面提供任务命令，不是可直接导入的 Gitee YAML，也没有声称已创建远程流水线。

### 质量检查任务

绑定 push 和合并请求，使用 Linux、Node.js 24，在仓库根目录运行：

```sh
set -eu
npm install --global pnpm@10.12.1
pnpm install --frozen-lockfile
pnpm exec playwright install --with-deps chromium
pnpm check
```

在 Gitee 保护 master 分支，并在平台支持时将质量检查设为合并条件。合并请求检查不需要 npm 发布令牌。浏览器及依赖安装可能需要预先配置 CI 镜像和系统权限。

### npm 发布任务

首次建议按第 4 节在本地完成包创建和账户验证，再接入自动发布。发布任务采用以下配置：

1. 从本仓库受保护的 master 获取已完成升版的提交；先使用人工触发或审批，确认通过后再配置版本提交触发。不要允许任意合并请求运行带发布凭据的任务。
2. 使用 Node.js 24、pnpm 10.12.1 和完整 Git 历史，在同一提交执行检查与发布；禁止两个版本任务并发发布。
3. 在 CI 的密钥变量中设置 `NPM_TOKEN`，启用日志脱敏。使用具有目标包写权限的 npm granular token；无人值守发布通常需要允许绕过 2FA，包策略也必须允许令牌发布。按 npm 当前界面设置有效期，过期后轮换。
4. 首次创建包前，受限于「现有包」的令牌可能无法创建新包。若包策略强制交互 2FA 或仅允许可信发布者，不要期待普通令牌能工作，先在 npm 完成相应账户配置。
5. 质量检查成功后执行下面命令。不要同时再由本地或 GitHub 发布同一版本。

任务命令使用 Bash；NPM_TOKEN 由平台注入，不填写到代码中：

```sh
set -eu
set +x
: "${NPM_TOKEN:?请在流水线密钥变量中配置 NPM_TOKEN}"

npm install --global pnpm@10.12.1

task_npmrc="$(mktemp)"
chmod 600 "$task_npmrc"
trap 'rm -f "$task_npmrc"' EXIT
printf '%s\n' \
  'registry=https://registry.npmjs.org/' \
  '//registry.npmjs.org/:_authToken=${NPM_TOKEN}' > "$task_npmrc"
export NPM_CONFIG_USERCONFIG="$task_npmrc"
export NPM_CONFIG_REGISTRY=https://registry.npmjs.org/
export NPM_CONFIG_PROVENANCE=false

pnpm install --frozen-lockfile
pnpm exec playwright install --with-deps chromium
pnpm check

# 两个包均为预发布版本时发 next，均为稳定版本时发 latest。
# 混合状态先停止，避免意外改变另一包的发布通道。
release_channel="$(node --input-type=module <<'NODE'
import { readFileSync } from 'node:fs';
const versions = ['ui', 'utils'].map((name) =>
  JSON.parse(readFileSync(`packages/${name}/package.json`, 'utf8')).version,
);
const prereleases = versions.filter((version) => version.includes('-')).length;
if (prereleases !== 0 && prereleases !== versions.length) {
  throw new Error('两个包处于不同发布阶段，请先核对版本和发布通道');
}
console.log(prereleases ? 'next' : 'latest');
NODE
)"

pnpm exec changeset publish --tag "$release_channel"
```

临时 npm 配置中的 `${NPM_TOKEN}` 保留为字面量，由 npm 读取时解析；脚本不会把实际令牌写进仓库。不要启用 shell 调试或打印令牌内容。

发布任务必须在流水线配置中限制来源分支、审批权限和并发；上述命令本身不校验平台的分支权限。建议质量任务不注入令牌，发布任务在审批后的独立执行环境运行。

任务通过后查询 npm 版本及 dist-tags，再由具有最小写权限的 Gitee 凭据推送本次包标签。如果尚未配置 Git 标签推送凭据，可由维护者核对发布任务的确切提交及 npm 版本后补建并推送对应标签；不要给检查任务增加仓库写权限。

这套 Gitee 流程保留人工提交版本变更，CI 执行检查和发布。仓库现有的 Changesets GitHub Action 不会在 Gitee 自动创建版本 PR；如果需要 Gitee 自动创建升版 PR，还需另行接入机器人和 Gitee API。

## 7. 发布失败与版本恢复

- EPRIVATE 且日志显示 `auro-workspace@0.0.0`：发布目录选错了。根目录保留 `private: true`，在根目录使用第 4 节的 `pnpm exec changeset publish --tag next` 命令选择公开子包，不要把根目录改成可发布。
- E403 且明确提示 `Two-factor authentication or granular access token with bypass 2fa enabled is required`：npm 认证方式不满足发布要求。人工发布时先在 npm 账号设置中启用 2FA，再 `npm login --registry=https://registry.npmjs.org/`，重新执行正确的子包发布流程，按提示完成认证。CI 使用具有目标包发布权限且允许绕过 2FA 的 granular token，并确认包策略允许此方式；仅登录成功并不能证明可以发布。
- E401 / E403：确认官方 registry、登录账号、scope 权限、令牌有效期、2FA 和包发布策略。
- 版本已存在：npm 同名同版本不能覆盖。若是重跑部分成功的发布，先查询两个包的精确版本及 integrity，再重试；Changesets 会跳过已有版本。如果内容需要修复，添加新的 patch Changeset，构建检查后发新版本。
- 两个包只成功一个：保留本次版本提交，核对已成功的包再重跑发布，不要为了重试把两个包全部再次升版。
- npm 成功、Git 标签推送失败：先核对已发布版本和对应代码提交，只恢复缺失的标签，不重复改版本。
- beta 意外更新了 latest：先用 `npm view 包名 dist-tags --json` 核对。若已有可用稳定版，可用 `npm dist-tag add 包名@稳定版本 latest --registry=https://registry.npmjs.org/` 恢复默认入口；这不会撤销错误版本，后续仍需发修复版。

参考：[Gitee Go](https://gitee.com/gitee-go)、[npm 作用域包](https://docs.npmjs.com/about-scopes)、[npm 访问令牌](https://docs.npmjs.com/about-access-tokens)、[Changesets](https://github.com/changesets/changesets)。
