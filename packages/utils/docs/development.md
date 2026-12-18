# 新增工具函数开发流程

本文按当前 @aurorz/utils 工程编写，命令在仓库根目录运行。新增函数首先确定入口，再补实现、导出、测试和文档。以下示例说明操作方式，不会把示例函数自动加入库。

## 1. 选择正确的入口

| 函数类型                       | 实现位置                                               | 消费者导入            | 约束                                                     |
| ------------------------------ | ------------------------------------------------------ | --------------------- | -------------------------------------------------------- |
| 普通数据、日期、金额、异步工具 | packages/utils/src/core/*.ts                           | @aurorz/utils         | 导入不依赖 Vue、window 或 document                       |
| 浏览器存储、文件、事件、压缩等 | packages/utils/src/browser/index.ts 或该目录下的新文件 | @aurorz/utils/browser | 导入不能立即操作 DOM；真正需要浏览器的函数调用时检查环境 |
| Vue 组合式函数                 | packages/utils/src/vue/index.ts 或该目录下的新文件     | @aurorz/utils/vue     | 处理挂载、卸载及监听器 / 定时器清理                      |

入口文件是 packages/utils/src/index.ts、browser.ts、vue.ts。browser.ts / vue.ts 已 export * 其目录的 index.ts。在原目录 index.ts 直接添加 export function 会自动透传；新建文件则需要在相应 index.ts 补 export。

不要为每一个函数新增 package exports。当前公开的是入口分组，只有确实要新增一个公开子路径时才修改 package.json 和 Vite 入口。compat.ts 会汇总普通、浏览器和 Vue 入口，新增命名导出会被兼容对象收集；不需要为新 API 强加旧名字。

## 2. 必改和按需修改清单

| 文件或目录                                                      | 操作             | 内容                                                                  |
| --------------------------------------------------------------- | ---------------- | --------------------------------------------------------------------- |
| packages/utils/src/core/*.ts 或 browser / vue 目录              | 新增或修改       | 实现、参数和返回类型、异常与清理逻辑                                  |
| packages/utils/src/index.ts 或对应目录 index.ts                 | 核对并修改       | 保证函数从正确的公开入口导出                                          |
| packages/utils/tests/core.test.ts、browser.test.ts 或新测试文件 | 修改或新建       | 正常用法、边界、类型对应语义及错误行为                                |
| apps/docs/src/examples/utils/catalog.ts                         | 修改             | 函数目录、签名、用途、调用、返回示例、run 回调                        |
| apps/docs/src/examples/utils/parameters.ts                      | 修改             | 自动运行函数的输入控件、初值、参数转换                                |
| apps/docs/src/examples/utils/code-examples.ts                   | 修改             | 可复制的完整调用代码，尤其是回调、泛型、异步和清理                    |
| apps/docs/src/examples/utils/UtilityPlayground.vue              | 按需修改         | 文件选择、下载、事件、轮询、Vue Hook 等专用交互                       |
| docs/reference/utils/core.md、async.md、browser.md 或 vue.md    | 修改对应文档     | 参数、默认值、返回值、异常、限制和完整用法                            |
| packages/utils/README.md                                        | 按需修改         | 新入口、重要能力或环境要求                                            |
| scripts/check-package.mjs                                       | 按需修改         | 为新公开能力补仓库外 ESM / CJS、类型和环境消费验证                    |
| tests/e2e/docs.spec.ts                                          | 核对并修改       | 当前工具目录总数固定为 36；新增目录项后按实际更新                     |
| vitest.config.ts                                                | 按需修改         | core/*.ts 已纳入覆盖率；新增 browser / vue 覆盖统计需明确扩展 include |
| packages/utils/package.json、pnpm-lock.yaml                     | 有新依赖时修改   | 通过 pnpm 命令管理依赖，不手改锁文件                                  |
| packages/utils/vite.config.ts、package.json exports             | 仅新增入口时修改 | 构建入口、ESM / CJS 类型与产物映射                                    |
| .changeset/*.md                                                 | 新建             | 选 @aurorz/utils；按兼容性选 patch / minor / major                    |
| cspell.json                                                     | 按需修改         | 合理专有名词的拼写白名单                                              |

若目录项无需用户额外配置，则参数配置 fields 可以是空数组；但只要 catalog 中提供 run，当前 UtilityPlayground 就会读取其参数配置，所以不能漏掉 parameters.ts。

## 3. 普通函数示例

例如新增 packages/utils/src/core/text.ts：

```ts
/** 将 null / undefined 视为空文本，并去除两端空白。 */
export function trimText(value: string | null | undefined): string {
  return value?.trim() ?? '';
}
```

在 packages/utils/src/index.ts 增加：

```ts
export * from './core/text.js';
```

新增测试文件 packages/utils/tests/text.test.ts：

```ts
import { describe, expect, it } from 'vitest';
import { trimText } from '../src/core/text';

describe('trimText', () => {
  it('handles surrounding whitespace and absent values', () => {
    expect(trimText('  Auro  ')).toBe('Auro');
    expect(trimText(null)).toBe('');
    expect(trimText(undefined)).toBe('');
  });
});
```

函数根据真实契约处理边界，不默认吞掉所有异常。未知值使用 unknown 并进行必要的收窄；不要为了绕过检查添加 any。

## 4. 浏览器函数和 Vue Hook

新增浏览器文件时，例如 browser/new-tool.ts，在 browser/index.ts export；不要从根 index.ts 导出，以免根入口加载浏览器模块和依赖。下载和存储等能力需考虑权限、配额和清理。涉及导入安全时，可在 Node 中导入 browser 入口但不调用 DOM 函数，确认模块加载不报错。

Vue Hook 在 vue/index.ts 接入。创建监听器时返回停止函数，组件卸载时自动释放；轮询要处理重复启动、取消请求和错误。函数应通过可观察行为验证，如触发 resize 后响应式值变化、卸载后不再触发回调。

现有 compress / uncompress 位于 browser/index.ts：它们同步处理 JSON 数据和 gzip Base64，解压兼容原始 JSON 字符串，空字符串返回 []。这与通用字节流压缩 API 不同，更新文档时不能混用描述。

## 5. 接入 5173 工具文档

### 函数目录 catalog.ts

将 trimText 加入 utilityCatalog，例如使用现有 data 分类：

```ts
entry(
  'trimText',
  'data',
  '去除文本两端空白，空值转为空文本',
  '(value: string | null | undefined) => string',
  "trimText('  Auro  ')",
  'Auro',
  undefined,
  (args) => core.trimText(String(args[0] ?? '')),
),
```

core 已从 @aurorz/utils 命名空间导入；浏览器函数用 browser，Vue Hook 需要专用交互。分类只使用当前 format / data / browser / async / vue，新增分类则同时修改 utilityCategories、联合类型和相关筛选。

### 简单输入 parameters.ts

```ts
trimText: {
  fields: [text('value', '文本内容', '  Auro  ')],
  toArguments: (values) => [String(values.value)],
},
```

优先用一个明确的输入框、数字框、开关或下拉框。仅需要结构化数据的场景才要求 JSON；不要让所有函数都填写 JSON 参数数组。异步结果与异常可交给现有 execute 展示，普通函数会自动运行。

### 完整代码 code-examples.ts

在 examples 对象中增加明确的代码字符串：

```ts
trimText: `import { trimText } from '@aurorz/utils';

const input = '  Auro  ';
const result = trimText(input);
console.log(result); // Auro`,
```

调用必须包含真实入口、变量定义和结果处理。异步函数写 await / try-catch；事件、订阅和轮询包含取消代码；Vue Hook 提供完整 script setup / template 示例。不能只写函数名或不完整的省略号。框架已支持复制，不需要再创建重复的复制按钮。

目录的 run 只适用于可由参数直接执行的函数。下载、文件、DOM、事件和 Vue 生命周期等专用场景需要在 UtilityPlayground.vue 接入控制、执行和 onUnmounted 清理；可参考已有的 fileToBase64、addEvent、usePolling。

### API 参考文档

同步修改 docs/reference/utils 中对应分类文件。写清参数单位、默认值、输入类型、输出结构、异常行为、环境要求和副作用。函数名称或返回值变更时，全仓搜索旧名字并更新调用、示例和类型说明，不应只修改一份目录。

## 6. 依赖和产物

安装依赖始终限定到 utils，避免污染根工作区：

```sh
# 会在运行时从产物中外部导入的依赖：
pnpm --filter @aurorz/utils add 包名
# 仅构建或类型使用的依赖：
pnpm --filter @aurorz/utils add -D 包名
```

把“包名”替换为实际 npm 包。这两条是不同用途，不是要求连续执行。

当前 utils Vite 仅将 vue 外置，pako 被打入 browser 产物，类型包只参与开发。新增依赖要确认打包策略和许可证；外置的运行时依赖必须在 dependencies 或合适的 peerDependencies 中声明，不能只放 devDependencies。公开 .d.ts 如果引用第三方类型，消费者也必须能解析其类型。

不要手改 packages/utils/dist、.d.cts 或锁文件。常规新增函数不修改 finalize-types.mjs；新增顶级入口才核对 Vite、exports 和 .d.cts 输出。

## 7. 验证顺序

```sh
pnpm exec vitest run packages/utils/tests/text.test.ts
pnpm typecheck
pnpm --filter @aurorz/utils build
pnpm dev:docs
```

打开 http://localhost:5173/#/utils ，搜索新函数，输入普通值、边界值和错误值，确认结果、错误提示与复制代码。若需要在 5174 site 中临时验证，直接按需 import 函数并展示结果，不新建工具目录界面。

在 scripts/check-package.mjs 中为新函数补公开入口的实际调用和断言；需要类型验证时加入 types.mts / types.cts。确认纯工具独立安装不会意外依赖 Vue，浏览器及 Vue 入口不会串入根入口。

```sh
pnpm changeset
# 新增兼容函数通常选择 @aurorz/utils 的 minor。
pnpm check
```

首次运行需要安装 Playwright Chromium；本机可用 `PLAYWRIGHT_CHANNEL=chrome pnpm check`。常规实现、测试、文档和 Changeset 作为同一功能提交；Git 操作详见 [提交与发布协作流程](../../../docs/development-workflow.md)。

## 8. 最后自查

- [ ] 函数位于正确的 core / browser / vue 入口，并且可以从公开包导入。
- [ ] 类型、参数、返回值、异常和副作用明确，必要的清理可用。
- [ ] 测试覆盖契约与边界；包构建和消费者导入通过。
- [ ] 目录、输入控件、完整复制代码和对应 API 文档同步。
- [ ] 工具数量断言、依赖、锁文件和 Changeset 已核对。
