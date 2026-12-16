# 发布维护手册

## 当前状态

已交付本地流水线定义；尚无配置到本目录的远程仓库、npm 发布身份。没有向 npm 发送发布请求，没有创建远程 GitHub 项目。2026-12-16 查询 `@aurorz/ui` 和 `@aurorz/utils` 均未返回公开版本；这不等于已经拥有 scope 发布权限。

## 首次启用

1. 为本仓库配置 GitHub remote，保护 `master` 和 `next`，将 Quality / quality 设置为必过检查。
2. 仓库 Actions 设置允许创建版本 PR。在 npm environment 配置 RELEASE_PR_TOKEN，使用仅限本仓库 contents / pull requests 权限的 GitHub App 安装 token 或细粒度 PAT，确保自动创建的版本 PR 能触发 Quality 检查。默认 GITHUB_TOKEN 创建的 PR 不会触发新工作流，因此这里不使用其作为静默回退。token 到期后及时轮换。
3. 创建 npm 组织或确认 `aurorz` scope 权限。首次包创建及可信发布绑定按 npm 当前流程进行，先从 next 发布 beta。
4. 在 npm 为两个包配置 Trusted Publisher：实际仓库 owner/name、release.yml（包含 master 正式版和 next 预发布分支）与 npm environment。
5. GitHub environments 配置 `npm`。npm environment 仅允许 master、next 两条受保护分支；两个发布通道共用 release.yml 与并发锁。
6. npm 信任关系未建立时，保持环境限制，不能期待只有 workflow 文件就能完成发布。

使用 Gitee 主仓时需要接入其实际 CI 平台；不能直接运行此处 GitHub Actions。旧仓库未被迁移或删除。

## 日常版本

```sh
pnpm changeset
# 选择 ui 或 utils，选择 patch/minor/major，描述用户可见变化
```

合并业务 PR 后，Changesets Action 创建版本 PR；合并版本 PR 后，同一提交通过 `pnpm check`，随后自动 publish。组件库与工具包独立版本，只有真实依赖才联动范围。

当前版本为 `1.0.0-beta.0`，正式流程拒绝带预发布标识的版本。首次正式版本需要先在版本 PR 中收敛为稳定版。

## next 预发布

```sh
# 在 next 分支，首次进入预发布模式；提交 pre.json
pnpm changeset pre enter next
pnpm changeset
# 提交并合并 next；预发布工作流创建 next 版本 PR
```

next 版本 PR 合并后，以 `next` dist-tag 发布，不能更新 latest。通过下一次 Changeset 推进预发布版本。

稳定版收敛：

```sh
pnpm changeset pre exit
pnpm changeset version
# 核对稳定版本、日志与依赖，提交 PR 合入 master
```

不能将 prerelease 状态未经处理直接合并 master。具体版本 PR 合并策略需在首次 beta 演练时验证。

## 失败恢复

- 检查质量、npm 发布、tag/Release各阶段输出，分别恢复。
- npm 发包不可原子回滚。两个包只成功一个时，查询 npm 版本及 integrity 后再重跑，Changesets 会跳过已存在版本；不要手工伪造成功日志。
- 同一版本不可覆盖。内容错误时添加 patch Changeset 并发新版本；需要紧急退回使用入口时调整 dist-tag，不改旧 tarball。
- npm 成功但标签创建失败时，核对远程版本与该提交产物，再为已发布版本恢复标签和 Release。
- CI 发布与预发布共用并发组，不能互相抢占，也不能被新任务自动取消。
- 使用 OIDC 时 CI 不需要仓库内 npm token；若平台要求凭据，放在 environment secret，限定包权限与有效期，不能写入文件。

## 本地演示场

仅提供 apps/site，通过 pnpm dev 先构建库再启动组件测试页。页面通过 workspace 包展示组件交互，不提供侧边栏、API 或工具文档，不构建或部署站点。远程 CI 与 npm 发包的首次真实演练属于账户配置完成后的验收，不能标记为本地已经验证。
