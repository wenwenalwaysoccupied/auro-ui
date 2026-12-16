# 主题与样式

组件只使用 `au-` 前缀，不自动加载全站 reset。选择一种样式加载方式即可，重复引入全量与单组件样式没有必要。

## CSS 变量

```css
:root {
  --au-color-primary: #df562e;
  --au-color-primary-hover: #c84623;
  --au-color-text: #24251f;
  --au-color-muted: #777970;
  --au-color-surface: #fff;
  --au-color-background: #f7f7f2;
  --au-color-border: #e3e4dc;
  --au-radius: 7px;
  --au-z-dropdown: 2000;
  --au-z-modal: 3000;
}
```

浮层会 Teleport 到 body；若需要更换浮层主题，请在根节点定义变量。仅在组件外层设置变量不会传递给已传送到 body 的 DOM。

## 按需样式

```ts
import '@aurorz/ui/button/style.css';
import '@aurorz/ui/query-table/style.css';
```

每个组件样式入口包含公共 tokens；组合组件会包含其依赖组件样式。也可统一导入 `@aurorz/ui/style.css`。

## 可选 reset 和 Less

```ts
import '@aurorz/ui/reset.css';
```

Less 入口 `@aurorz/ui/theme.less` 用于已有 Less 工程覆盖基础变量；需要项目自身安装 Less。更推荐直接使用 CSS 变量，无需 Less 运行依赖。

本期没有暗色主题承诺；后续主题扩展不会改变公开变量入口。
