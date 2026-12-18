# Auro UI

面向 Vue 3.5 的组件库，支持完整类型、按需导入和独立样式。

当前版本为本地 beta 基线，正式安装方式以 npm 实际发布状态为准。

```sh
pnpm add @aurorz/ui@next vue
```

```ts
import { Button } from '@aurorz/ui/button';
import '@aurorz/ui/button/style.css';
```

## 批量输入

BatchInput 将粘贴的简单文本列表拆分为条目，自动去重并保留格式错误供编辑。支持邮箱基本格式、11 位中国大陆手机号及自定义同步校验。

```ts
import { BatchInput, type BatchInputInstance } from '@aurorz/ui/batch-input';
import '@aurorz/ui/batch-input/style.css';
```

通过 v-model 绑定字符串数组。格式错误仍包含在数组中，提交前使用实例的 validate() 检查；hasPending() 检查是否存在未添加草稿或未保存编辑。max 限制条目数量，超限内容保留在输入区。仅解析常见分隔符，不按 CSV 引号规则解析，也不检查邮箱或手机号是否真实存在。

## 运行环境

Node.js 20.19+；组件需要 Vue 3.5+；纯工具可在 Node 环境使用，浏览器能力需现代浏览器。

## 入口

默认命名导出与 Vue 插件；组件子路径；hooks；directives；style.css；reset.css；兼容名称入口 compat。

ESM 与 CJS 均附带对应类型声明。运行本仓库的 pnpm dev 可启动本地组件测试页，通过工作区包检查组件交互。

## 组件

- 基础与布局：Button、Input、Icon、Space、Layout、LayoutHeader、Scrollbar。
- 表单：Select、Radio、RadioGroup、Checkbox、CheckboxGroup、Switch、Transfer、BatchInput。
- 导航：HeaderMenu、Menu、Dropdown。
- 数据展示：Table、QueryTable、Tag、Carousel、Tree。
- 反馈与业务：Alert、Modal、Login、VerificationCode。

Select 支持单选、多选、搜索、清空和禁用选项；Tree 支持选中、展开、父子关联或独立勾选及搜索；Transfer 支持左右移动、两侧搜索、全选和禁用项。表单值由调用方通过 v-model 接收；Alert 的关闭事件由调用方控制可见性。

组件样式可使用统一入口 `@aurorz/ui/style.css`，也可从 `@aurorz/ui/select/style.css` 等组件子路径导入；Tree 与 Transfer 的样式入口包含依赖样式。组件支持服务端渲染，Select 与 Dropdown 的浮层在客户端打开后挂载到 body。

仓库开发请阅读 [新增组件开发流程](https://github.com/wenwenalwaysoccupied/auro-ui/blob/master/packages/ui/docs/development.md)，包含必须修改的导出、样式、文档、测试和构建文件。

## License

MIT © aurorz
