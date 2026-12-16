# Vue 组合式函数

```ts
import { useMouse, useWindowSize, usePolling } from '@aurorz/utils/vue';
```

仅在 Vue setup 生命周期内调用。监听在 mounted 注册，unmounted 时释放；导入本身不访问 DOM。

## API

| 函数          | 返回                                    | 行为                                                                |
| ------------- | --------------------------------------- | ------------------------------------------------------------------- |
| useMouse      | `{ x, y }` 只读 `Ref<number>`           | clientX / clientY，初始 0                                           |
| useWindowSize | `{ width, height }` 只读 `Ref<number>`  | 挂载后更新视口大小，服务端初始 0                                    |
| usePolling    | `{ data, error, running, start, stop }` | 默认 mounted 启动；options.immediate=false 时手动启动；卸载中止任务 |

## 组件相关 hooks

```ts
import {
  useModalVisible,
  useNow,
  useTableList,
  useTableSelection,
  useRouteActive,
} from '@aurorz/ui/hooks';
```

| 函数              | 主要参数和返回                                                                                                  |
| ----------------- | --------------------------------------------------------------------------------------------------------------- |
| useModalVisible   | `(initial=false)`，返回 visible/open/close/toggle                                                               |
| useNow            | `(interval=1000)`，返回只读 `Ref<Date>`，卸载清理定时器                                                         |
| useTableList      | `(request: (AbortSignal) => Promise<T[]>)`，返回 data/loading/error/refresh；手动 refresh，旧请求会被新请求中止 |
| useTableSelection | `<Key>()`，返回 selected/toggle/clear                                                                           |
| useRouteActive    | `(path: Ref<string>)`，返回跟随 path 的只读 active，不依赖 Vue Router                                           |

## 指令

```ts
import { focus, autoScroll } from '@aurorz/ui/directives';
```

focus 的值为 false 时不自动聚焦。autoScroll 的值为滚动速度（px/秒，默认 20）或 false，使用 requestAnimationFrame，卸载时取消；当前版本仅在挂载时读取配置。
