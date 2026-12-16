# 事件与异步

## createEventBus

```ts
import { createEventBus } from '@aurorz/utils';

const bus = createEventBus<{ saved: { id: number } }>();
const off = bus.on('saved', (value) => console.log(value.id));
bus.emit('saved', { id: 1 });
off();
bus.clear();
```

每个实例独立，不建立全局单例。on 返回取消订阅函数；emit 按当前监听快照同步执行，监听回调抛错会向调用方传播。

## createPolling

```ts
import { createPolling } from '@aurorz/utils';

const polling = createPolling(
  (signal) => fetch('/api/status', { signal }).then((response) => response.json()),
  { interval: 2000, onResult: (result) => console.log(result), onError: console.error },
);
polling.start();
polling.stop();
```

- 不自动启动；start 重复调用不会启动第二条轮询。
- 前一任务结束后再等待 interval，避免任务重叠。
- stop 取消后续计时并中止 signal；任务需自行支持 AbortSignal 才能终止底层操作。
- 已取消任务结果不会触发回调，可以重新 start。
- 回调应自行处理业务异常；组件中建议使用自动清理的 usePolling。
