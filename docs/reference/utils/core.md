# 核心工具

```ts
import { formatDate, relativeTime, unique, amountCapital } from '@aurorz/utils';
```

默认入口没有 Vue 或 DOM 依赖，可直接在 Node 环境导入。数字时间戳为毫秒；相对时间的月与年采用近似时长，不用于财务或日历结算。

## 日期与时间

| 函数                    | 签名 / 返回值                                | 约定                                                                       |
| ----------------------- | -------------------------------------------- | -------------------------------------------------------------------------- |
| formatDate / formatTime | `(DateInput, pattern?, { utc? }?) => string` | pattern 支持 yyyy、MM、dd、HH、mm、ss；默认本地时区；无效输入抛 RangeError |
| relativeTime            | `(value, now?, locale?) => string`           | 默认 now 为当前时间，locale 为 zh-CN                                       |
| isLeapYear              | `(year: number) => boolean`                  | 年份必须为整数                                                             |
| lastDay                 | `(year, month) => number`                    | month 为 1–12，越界抛 RangeError                                           |
| getIntradayZeroTime     | `(value?) => number`                         | 返回所给日期本地零点毫秒值                                                 |

```ts
formatDate('2026-12-16T08:00:00Z', 'yyyy-MM-dd HH:mm', { utc: true });
// '2026-12-16 08:00'
lastDay(2024, 2); // 29
```

## 数据与校验

| 函数               | 签名 / 返回值                             | 约定                                                                            |
| ------------------ | ----------------------------------------- | ------------------------------------------------------------------------------- |
| unique / uniqueArr | `(readonly T[]) => T[]`                   | Set 语义，保留首次出现顺序                                                      |
| uniqueBy           | `(items, keyGetter) => T[]`               | 按指定键去重                                                                    |
| deepClone          | `(value: T) => T`                         | 使用 structuredClone，支持循环引用；不支持函数、DOM 等不可克隆数据              |
| chunk              | `(items, size) => T[][]`                  | size 必须为正整数，不修改源数组                                                 |
| isNil              | `(unknown) => value is null or undefined` | 仅识别 null / undefined                                                         |
| isNumber           | `(unknown) => value is number`            | 仅接受有限 number                                                               |
| isEmptyObject      | `(unknown) => boolean`                    | 仅识别无自有键的普通对象                                                        |
| every              | `(items, predicate) => boolean`           | 原生 every 语义，空数组返回 true                                                |
| uuid / UUID        | `() => string`                            | crypto.randomUUID，浏览器需要支持对应 Web Crypto API                            |
| validators         | email / mobile / url                      | 格式校验；mobile 为中国大陆手机号形式；url 仅接受 HTTP(S)，不代替服务端业务校验 |

## 数字与金额

| 函数              | 签名                           | 边界                                                   |
| ----------------- | ------------------------------ | ------------------------------------------------------ |
| thousandSeparator | `(number or string) => string` | 保留字符串小数位，不接受指数表示、NaN、Infinity        |
| amountCapital     | `(number or string) => string` | 至多 16 位整数、2 位小数；需要精确金额时传十进制字符串 |

```ts
thousandSeparator('1234567.890'); // '1,234,567.890'
amountCapital('10001.05'); // '壹万零壹元零伍分'
uniqueBy([{ id: 1 }, { id: 1 }], (item) => item.id); // [{ id: 1 }]
```

事件和轮询见[事件与异步](./async)。
