# 文档演示站部署

5173 是文档演示站；5174 是开发者 site。线上只部署 apps/docs 构建产物，开发 site 不部署。

## 构建静态文件

在 Auro UI 根目录执行：

```sh
pnpm install --frozen-lockfile
pnpm build:docs
```

产物目录是 `apps/docs/dist`，入口是 `index.html`。Vite 使用相对资源路径，支持根域名或 `/auro-ui/` 子目录；页面采用 hash 路由，无需服务端为组件页面配置 history 回退。不要直接上传 Vue / TypeScript 源码作为网站。

## Gitee 托管前提

把代码推送到 Gitee 不会自动启动静态网站。先在已登录的实际仓库中确认是否具备 Gitee Pages 服务；当前公开仓库菜单未显示 Pages，尚未确认该账号可开通服务。

如果账号确实有 Pages，按该服务实际界面指定静态产物所在的分支和目录，再触发部署。确认部署成功、首页及组件页面均可从公网访问后，才能把服务返回的 URL 作为官网地址。不要将尚未验证的 gitee.io URL 作为已部署地址。

如果没有 Pages，需要把构建产物部署到已有服务器或另选静态托管服务。Gitee Go 是构建和部署流水线，它仍然需要一个实际的托管目标，不会仅凭构建任务生成公网网站。

## 推送代码

```sh
git add .
pnpm commit
git push origin master
```

提交使用本项目的 git-cz 入口，网站部署与 npm 发包独立。不要为部署文档执行 npm publish。

## 部署验收

- 访问静态首页，确认 JS、CSS、图片没有 404。
- 打开 `#/components/button`，确认按钮交互、API 和源码复制。
- 打开 `#/utils`，确认工具函数输入及运行结果。
- 手机宽度检查导航和示例；只有托管服务返回的公网 URL 验证成功才算上线。
