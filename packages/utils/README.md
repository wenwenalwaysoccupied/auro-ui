# Auro Utils

类型完整的实用工具集。默认入口无 Vue 与 DOM 依赖，浏览器工具和 Vue hooks 分入口使用。

当前版本为本地 beta 基线，正式安装方式以 npm 实际发布状态为准。

```sh
pnpm add @aurorz/utils@next
```

```ts
import { formatDate, unique } from '@aurorz/utils';
import { downloadFile } from '@aurorz/utils/browser';
import { useMouse } from '@aurorz/utils/vue';
```

## 运行环境

Node.js 20.19+；组件需要 Vue 3.5+；纯工具可在 Node 环境使用，浏览器能力需现代浏览器。

## 入口

默认纯函数；browser：浏览器 API；vue：Vue 组合式函数；compat：旧默认对象的迁移辅助。

ESM 与 CJS 均附带对应类型声明。运行本仓库的 pnpm dev 可查看 API 与交互示例。仓库开发请阅读 [新增函数开发流程](https://github.com/wenwenalwaysoccupied/auro-ui/blob/master/packages/utils/docs/development.md)，包含入口选择、函数实现、API 文档、交互示例与验证步骤。

## License

MIT © aurorz
