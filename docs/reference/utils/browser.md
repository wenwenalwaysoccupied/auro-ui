# 浏览器工具

```ts
import { createStorage, downloadFile, fileToBase64 } from '@aurorz/utils/browser';
```

导入不会操作 DOM。需要浏览器的函数在调用时验证环境；存储、文件选择、下载、全屏等能力仍受浏览器权限、用户手势和跨域策略影响。

## API

| 函数          | 参数                                 | 返回与说明                                                                    |
| ------------- | ------------------------------------ | ----------------------------------------------------------------------------- |
| downloadFile  | `(Blob or URL string, filename?)`    | void；Blob URL 延迟回收，链接点击后从 DOM 移除；跨域 URL 由浏览器决定下载行为 |
| fileToBase64  | `(Blob)`                             | `Promise<string>`，得到 data URL，读取失败会拒绝                              |
| blobToJSON    | `<T>(Blob)`                          | `Promise<T>`，无效 JSON 拒绝；T 仅类型标注，不做运行时结构验证                |
| createStorage | `({ prefix?, storage?, now? }?)`     | 返回 set/get/remove/clear；默认 prefix 为 auro:，默认 localStorage            |
| addEvent      | `(target, type, listener, options?)` | 返回清理函数                                                                  |
| setInnerText  | `(HTMLElement, text)`                | 使用 textContent，内容不会被解释为 HTML                                       |
| checkSys      | `()`                                 | 基于 User-Agent 的粗略平台名称，不用于权限或安全判断                          |
| compress      | `(data: unknown)`                    | 同步返回 gzip Base64 字符串，先 JSON.stringify 再用 pako 压缩                 |
| uncompress    | `(Base64 or string)`                 | 同步返回还原的 JSON 数据，兼容原始 JSON 字符串；空字符串返回 []               |

压缩实现随 browser 入口打包，不需要调用方额外安装 pako，也不依赖浏览器原生压缩流 API。compress / uncompress 使用同步接口，支持 JSON 可序列化的数据及中文内容。

## 存储

```ts
const storage = createStorage({ prefix: 'my-app:' });
storage.set('user', { name: 'Auro' }, 60_000);
const user = storage.get<{ name: string }>('user'); // 对象或 null
storage.remove('user');
storage.clear(); // 只删除 my-app: 命名空间
```

TTL 单位为毫秒，0 表示立即过期。get 会移除过期或损坏记录；浏览器存储访问异常和容量不足由调用方处理。不要把密码和私密认证信息写入演示存储。
