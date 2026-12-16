import type { UtilityEntry } from './catalog';

const examples: Record<string, string> = {
  uniqueBy: `import { uniqueBy } from '@aurorz/utils';

const users = [
  { id: 1, name: '小明' },
  { id: 1, name: '小红' },
  { id: 2, name: '小李' },
];
const result = uniqueBy(users, (user) => user.id);

console.log(result);
// [{ id: 1, name: '小明' }, { id: 2, name: '小李' }]`,
  deepClone: `import { deepClone } from '@aurorz/utils';

const original = { user: { name: 'Auro', role: '开发者' } };
const copy = deepClone(original);
copy.user.name = '小明';

console.log(copy.user.name); // 小明
console.log(original.user.name); // Auro，原对象不受影响`,
  createStorage: `import { createStorage } from '@aurorz/utils/browser';

// 在浏览器中调用；同一前缀下的记录属于同一个命名空间。
const storage = createStorage({ prefix: 'auro-demo:' });

storage.set('user', { name: 'Auro' }, 60_000);
const user = storage.get<{ name: string }>('user');
console.log(user?.name); // Auro；记录过期后 get 返回 null

storage.remove('user');
console.log(storage.get('user')); // null

// 清除当前命名空间内的全部记录。
storage.clear();`,
  fileToBase64: `<script setup lang="ts">
import { ref } from 'vue';
import { fileToBase64 } from '@aurorz/utils/browser';

const result = ref('');
const error = ref('');

async function readFile(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0];
  if (!file) return;
  error.value = '';
  result.value = '';
  try {
    result.value = await fileToBase64(file);
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : String(cause);
  }
}
</script>

<template>
  <label>选择文件 <input type="file" @change="readFile" /></label>
  <p v-if="error" role="alert">{{ error }}</p>
  <textarea v-else :value="result" readonly aria-label="Base64 结果" />
</template>`,
  blobToJSON: `import { blobToJSON } from '@aurorz/utils/browser';

const blob = new Blob([JSON.stringify({ ok: true, count: 3 })], {
  type: 'application/json',
});

try {
  const result = await blobToJSON<{ ok: boolean; count: number }>(blob);
  console.log(result.ok, result.count); // true, 3
} catch (error) {
  console.error('JSON 读取失败', error);
}
// 泛型只声明类型，不校验读取数据的结构。`,
  downloadFile: `<script setup lang="ts">
import { downloadFile } from '@aurorz/utils/browser';

function download() {
  const file = new Blob(['Hello, Auro!'], { type: 'text/plain;charset=utf-8' });
  downloadFile(file, 'auro-demo.txt');
}
</script>

<template>
  <button type="button" @click="download">下载文本文件</button>
</template>`,
  addEvent: `<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { addEvent } from '@aurorz/utils/browser';

const button = ref<HTMLButtonElement>();
const count = ref(0);
let off: (() => void) | undefined;

onMounted(() => {
  if (!button.value) return;
  off = addEvent(button.value, 'click', () => {
    count.value++;
  });
});

function stopListening() {
  off?.();
}
onUnmounted(stopListening);
</script>

<template>
  <button ref="button" type="button">点击次数：{{ count }}</button>
  <button type="button" @click="stopListening">取消监听</button>
</template>`,
  setInnerText: `<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { setInnerText } from '@aurorz/utils/browser';

const target = ref<HTMLElement>();
onMounted(() => {
  if (target.value) setInnerText(target.value, '<b>Hello, Auro!</b>');
});
</script>

<template>
  <!-- 原样显示 <b>Hello, Auro!</b>，不会解析为 HTML。 -->
  <p ref="target"></p>
</template>`,
  compressText: `import { compressText, uncompressText } from '@aurorz/utils/browser';

const text = 'Hello, Auro!';
try {
  const compressed = await compressText(text);
  console.log(compressed); // gzip 格式的 Uint8Array
  console.log(compressed.byteLength); // 压缩后的字节数

  const restored = await uncompressText(new Uint8Array(compressed));
  console.log(restored); // Hello, Auro!
} catch (error) {
  console.error('压缩或解压失败', error);
}`,
  uncompressText: `import { compressText, uncompressText } from '@aurorz/utils/browser';

try {
  // 这里先生成 gzip 数据；实际使用时也可以传入已有的 gzip 字节。
  const gzipBytes = new Uint8Array(await compressText('Hello, Auro!'));
  const text = await uncompressText(gzipBytes);
  console.log(text); // Hello, Auro!
} catch (error) {
  console.error('解压失败', error);
}`,
  createEventBus: `import { createEventBus } from '@aurorz/utils';

const bus = createEventBus<{ message: string }>();
const off = bus.on('message', (message) => {
  console.log('收到消息：', message);
});

bus.emit('message', 'Hello, Auro!'); // 收到消息：Hello, Auro!

off(); // 取消本次订阅
bus.emit('message', '这条消息不会触发上面的回调');
bus.clear(); // 不再使用时清理全部订阅`,
  createPolling: `<script setup lang="ts">
import { ref, onUnmounted } from 'vue';
import { createPolling } from '@aurorz/utils';

const count = ref(0);
const running = ref(false);
const error = ref('');
const polling = createPolling(() => count.value + 1, {
  interval: 1000,
  onResult(value) {
    count.value = value;
    error.value = '';
  },
  onError(cause) {
    error.value = String(cause);
  },
});

function start() {
  polling.start();
  running.value = polling.running;
}
function stop() {
  polling.stop();
  running.value = polling.running;
}
onUnmounted(stop);
</script>

<template>
  <p>执行次数：{{ count }}</p>
  <p v-if="error" role="alert">{{ error }}</p>
  <button type="button" :disabled="running" @click="start">开始轮询</button>
  <button type="button" :disabled="!running" @click="stop">停止</button>
</template>`,
  useMouse: `<script setup lang="ts">
import { useMouse } from '@aurorz/utils/vue';

// 在组件 setup 中调用；卸载组件时自动移除监听。
const { x, y } = useMouse();
</script>

<template>
  <p>鼠标坐标：X {{ x }} / Y {{ y }}</p>
</template>`,
  useWindowSize: `<script setup lang="ts">
import { useWindowSize } from '@aurorz/utils/vue';

// 在组件 setup 中调用；窗口变化时同步更新。
const { width, height } = useWindowSize();
</script>

<template>
  <p>窗口大小：{{ width }} × {{ height }} px</p>
</template>`,
  usePolling: `<script setup lang="ts">
import { usePolling } from '@aurorz/utils/vue';

let count = 0;
const { data, error, running, start, stop } = usePolling(() => ++count, {
  interval: 1000,
  immediate: false, // 点击开始后执行；组件卸载时自动停止。
});
</script>

<template>
  <p>执行次数：{{ data ?? 0 }}</p>
  <p v-if="error" role="alert">{{ String(error) }}</p>
  <button type="button" :disabled="running" @click="start">开始轮询</button>
  <button type="button" :disabled="!running" @click="stop">停止</button>
</template>`,
};

export function utilityCodeExample(tool: UtilityEntry): string {
  if (examples[tool.name]) return examples[tool.name];
  const imported = tool.name.split('.')[0];
  const module = tool.category === 'browser' ? '@aurorz/utils/browser' : '@aurorz/utils';
  return `import { ${imported} } from '${module}';

const result = ${tool.call};
console.log(result); // ${tool.output}`;
}
