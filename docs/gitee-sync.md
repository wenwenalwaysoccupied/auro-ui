# GitHub 自动拉取 Gitee

<!-- cspell:words wenwen noop -->

本项目使用 [.github/workflows/sync-gitee.yml](../.github/workflows/sync-gitee.yml) 在 GitHub Actions 中运行 [同步脚本](../scripts/sync-gitee.sh)，将 Gitee 更新拉取到 GitHub。

| 项目     | 配置                                              |
| -------- | ------------------------------------------------- |
| 来源     | <https://gitee.com/w1-1/auro-ui>                  |
| 目标     | <https://github.com/wenwenalwaysoccupied/auro-ui> |
| 分支     | master，以及 Gitee 存在时的 next                  |
| 自动执行 | 每小时第 17、47 分钟，约每 30 分钟一次            |
| 手动执行 | Actions → Sync from Gitee → Run workflow          |
| 同步方式 | 仅快进更新，保留提交记录，不创建合并提交          |

时间表使用 UTC；北京时间同样在每小时第 17、47 分钟执行。GitHub 定时任务可能排队延迟，不能保证推送到 Gitee 后立即同步。工作流必须先进入 GitHub 默认分支，定时任务才能运行。

## 1. 配置 GitHub Token

在 GitHub 个人设置中进入 **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**。

1. Resource owner 选择 GitHub 仓库所属账号。
2. Repository access 选择 Only select repositories，勾选 auro-ui。
3. Repository permissions 设置 **Contents: Read and write** 和 **Workflows: Read and write**。后者用于同步 `.github/workflows/` 的变更；不需要开启 Actions 管理权限。
4. 按需要设置有效期并生成 Token。
5. 到 GitHub 仓库 **Settings → Secrets and variables → Actions → New repository secret**，Name 填 `GITEE_SYNC_TOKEN`，Secret 填生成的 Token。

这里需要的是 **GitHub Token**，名称里的 Gitee 表示同步来源。当前 Gitee 来源是公开仓库，不需要配置 Gitee 账号或 Token。令牌到期后，生成替代令牌并更新同名 Secret。

不使用默认 `GITHUB_TOKEN` 推送，是因为它推送产生的事件通常不会再次触发其他 push 工作流。这里使用个人 Token，同步更新后可正常触发项目现有的 Quality、Release 和文档部署工作流；Release 的 `RELEASE_PR_TOKEN`、npm 可信发布者和 Pages 配置仍须分别满足原来的要求。

## 2. 首次启用

先按项目约定提交并推送到 Gitee：

```sh
git add .github/workflows/sync-gitee.yml scripts/sync-gitee.sh docs/gitee-sync.md README.md docs/releasing.md docs/development-workflow.md
pnpm commit
git push origin master
```

首次还需要把包含此工作流的提交送到 GitHub。当前本地 origin 是 Gitee，可先检查是否已有 github 远程：

```sh
git remote -v

# 仅在不存在 github 远程时执行。
git remote add github https://github.com/wenwenalwaysoccupied/auro-ui.git

git fetch github
git push github master
```

如果已有 github 远程，核对地址后直接 fetch 和 push；如果提示分支历史分叉，先合并 GitHub 独有提交并推回 Gitee，再继续，不要强制覆盖。GitHub 默认分支应为 master，且需允许 GitHub Actions 运行。

完成 Token 配置后，打开 **GitHub → Actions → Sync from Gitee → Run workflow**，选择 master，手动执行一次。检查日志中的 `already up to date`、`No changes to sync` 或 `Gitee branches synced to GitHub`。

启用后，日常仍在本地执行 `pnpm commit`，再 `git push origin master`；GitHub 会按时间表拉取。next 同理。此流程不修改本地 Git 远程，也不自动提交本地未提交的代码。

## 3. 同步范围与冲突

只更新 master 和 next，不同步其他分支、标签、Issue、PR、Release 或仓库设置。Gitee 没有 next 时跳过它，不删除 GitHub 现有分支；缺少 master 时直接失败。两个分支以原子方式推送，其中任意分支无法更新时，本次都不更新。

若 GitHub 有 Gitee 尚未包含的提交，同步会失败，日志提示 `GitHub ... has commits missing from Gitee`。先把 GitHub 的提交合并回 Gitee。以 master 为例，在干净工作区执行：

```sh
git fetch origin
git fetch github
git switch master
git merge --ff-only origin/master
git merge github/master

# 如有冲突，修复后暂存文件，通过 pnpm commit 完成合并提交。
# 按修改范围完成检查，再上传合并结果。
git push origin master
```

next 分叉时对 next 执行相同操作。之后重新手动运行同步，或等待定时任务。

**现有 Release 工作流会在 GitHub 创建版本 PR**。如果在 GitHub 合并了该 PR，需要将版本提交按上述方式同步回 Gitee，再继续在 Gitee 开发，否则后续单向同步会因历史分叉停止。合并版本 PR 仍可能触发 npm 发布，应沿用现有发布流程核对版本。

## 4. 常见失败

- 提示配置 `GITEE_SYNC_TOKEN`：在目标 GitHub 仓库添加同名 Actions Secret。
- 403 或 Token 失效：检查 Token 的目标仓库、有效期、Contents / Workflows 权限，以及组织是否要求审批。
- 分支保护拒绝：检查 GitHub Rulesets / Branch protection。当前流程直接快进推送，不会自动绕过保护或创建同步 PR；若要求只能通过 PR 更新，应调整仓库规则允许对应同步身份，或改用 PR 同步流程。
- 定时没有运行：确认文件已进入 GitHub 默认分支、Actions 已启用。公开仓库长期没有活动时，GitHub 可能自动停用定时工作流，需要重新启用。
- Gitee 连接失败：本次任务失败并保留 GitHub 原状态；检查日志后重试。仓库改为私有时需要另行接入只读认证。

仅本地验证通过不代表线上同步已经启用。首次提交到 GitHub、配置 Secret 和手动运行成功后，再以 Actions 页面结果确认。
