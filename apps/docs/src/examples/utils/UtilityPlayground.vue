<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';
import { Button, Icon, Input, Space } from '@aurorz/ui';
import { createEventBus, createPolling } from '@aurorz/utils';
import {
  createStorage,
  fileToBase64,
  downloadFile,
  addEvent,
  setInnerText,
  compressText,
  uncompressText,
} from '@aurorz/utils/browser';
import { useMouse, useWindowSize, usePolling } from '@aurorz/utils/vue';
import type { UtilityEntry } from './catalog';
import { parameterExamples, initialParameters, parameterArguments } from './parameters';
import { utilityCodeExample } from './code-examples';
const props = defineProps<{ tool: UtilityEntry }>();
const code = computed(() => utilityCodeExample(props.tool));
const codeLabel = computed(() =>
  code.value.startsWith('<script') ? 'Vue 完整示例' : 'TypeScript 示例',
);
const copyStatus = ref('');
async function copyCode() {
  try {
    await navigator.clipboard.writeText(code.value);
    copyStatus.value = '已复制';
  } catch {
    copyStatus.value = '复制失败，请选中下方代码手动复制';
  }
}
const parameters = parameterExamples[props.tool.name];
const values = ref(parameters ? initialParameters(parameters) : {});
const result = ref('');
const failed = ref(false);
const pending = ref(false);
let execution = 0;
let refreshTimer: ReturnType<typeof setTimeout> | undefined;
const text = ref('Hello, Auro!');
const count = ref(0);
const running = ref(false);
const eventButton = ref<HTMLButtonElement>();
const textTarget = ref<HTMLElement>();
const mouse = useMouse();
const size = useWindowSize();
const polling = createPolling(() => count.value + 1, {
  interval: 1000,
  onResult: (value) => {
    count.value = value;
  },
});
let nextValue = 0;
const vuePolling = usePolling(() => ++nextValue, { interval: 1000, immediate: false });
const bus = createEventBus<{ message: string }>();
let off: (() => void) | undefined;
const busOff = bus.on('message', (value) => {
  result.value = value;
});
const stringify = (value: unknown) =>
  value instanceof Uint8Array
    ? `Uint8Array ${JSON.stringify(Array.from(value))}`
    : typeof value === 'string'
      ? value
      : (JSON.stringify(value, null, 2) ?? String(value));
async function execute(task: () => unknown | Promise<unknown>) {
  const current = ++execution;
  pending.value = true;
  failed.value = false;
  try {
    const value = await task();
    if (current === execution) result.value = stringify(value);
  } catch (error) {
    if (current === execution) {
      failed.value = true;
      result.value = error instanceof Error ? error.message : String(error);
    }
  } finally {
    if (current === execution) pending.value = false;
  }
}
function run() {
  void execute(() => {
    return props.tool.run?.(parameterArguments(parameters, values.value));
  });
}
watch(
  values,
  () => {
    if (!props.tool.run || !parameters.fields.length) return;
    execution++;
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(run, 180);
  },
  { deep: true },
);
function store(action: 'set' | 'get' | 'remove') {
  void execute(() => {
    const storage = createStorage({ prefix: 'auro-demo:' });
    if (action === 'set') {
      storage.set('value', text.value, 60000);
      return '已保存，有效期 60 秒';
    }
    if (action === 'get') return storage.get('value') ?? '暂无记录或已过期';
    storage.remove('value');
    return '记录已删除';
  });
}
function download() {
  void execute(() => {
    downloadFile(new Blob([text.value]), 'auro-demo.txt');
    return '已请求下载 auro-demo.txt';
  });
}
function decompress() {
  void execute(async () => uncompressText(new Uint8Array(await compressText(text.value))));
}
function readFile(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0];
  if (file) void execute(() => fileToBase64(file));
}
function start() {
  polling.start();
  running.value = true;
}
function stop() {
  polling.stop();
  running.value = false;
}
const visibleResult = computed(() =>
  props.tool.name === 'useMouse'
    ? `X: ${mouse.x.value} / Y: ${mouse.y.value}`
    : props.tool.name === 'useWindowSize'
      ? `${size.width.value} × ${size.height.value}`
      : props.tool.name === 'usePolling'
        ? `结果: ${vuePolling.data.value ?? 0}\n运行中: ${vuePolling.running.value}`
        : props.tool.name === 'createPolling'
          ? `执行次数: ${count.value}\n运行中: ${running.value}`
          : result.value,
);
onMounted(() => {
  if (props.tool.run) run();
  if (props.tool.name === 'addEvent' && eventButton.value)
    off = addEvent(eventButton.value, 'click', () => {
      count.value++;
      result.value = `监听器收到 ${count.value} 次点击`;
    });
});
onUnmounted(() => {
  execution++;
  clearTimeout(refreshTimer);
  stop();
  off?.();
  busOff();
});
</script>
<template>
  <section class="auro-tool-playground" :aria-label="`${tool.name} 示例`">
    <header>
      <span>交互示例</span>
      <h2>{{ tool.name }}</h2>
      <p>{{ tool.description }}</p>
    </header>
    <div class="auro-tool-controls">
      <div v-if="tool.run" class="auro-tool-form">
        <div v-for="field in parameters.fields" :key="field.key" class="auro-tool-param">
          <label v-if="field.control === 'checkbox'" class="auro-tool-param__check"
            ><input v-model="values[field.key]" type="checkbox" />{{ field.label }}</label
          >
          <label v-else>
            <span class="auro-tool-param__label">{{ field.label }}</span>
            <select
              v-if="field.control === 'select'"
              v-model="values[field.key]"
              :aria-label="field.label"
            >
              <option v-for="option in field.options" :key="option.value" :value="option.value">
                {{ option.label }}
              </option>
            </select>
            <textarea
              v-else-if="field.control === 'textarea'"
              :value="String(values[field.key] ?? '')"
              rows="4"
              spellcheck="false"
              @input="values[field.key] = ($event.target as HTMLTextAreaElement).value"
            ></textarea>
            <input
              v-else
              v-model="values[field.key]"
              :type="field.control"
              :step="field.step ?? (field.control === 'number' ? '1' : undefined)"
            />
          </label>
          <p v-if="field.hint" class="auro-tool-param__hint">{{ field.hint }}</p>
        </div>
        <Button
          v-if="!parameters.fields.length && (tool.name === 'uuid' || tool.name === 'UUID')"
          @click="run"
          >重新生成</Button
        >
      </div>
      <template v-else-if="tool.name === 'createStorage'"
        ><Input v-model="text" label="存储内容" /><Space
          ><Button @click="store('set')">保存</Button><Button @click="store('get')">读取</Button
          ><Button @click="store('remove')">删除</Button></Space
        ></template
      >
      <label v-else-if="tool.name === 'fileToBase64'" class="auro-file-label"
        >选择文件<input type="file" aria-label="选择转换文件" @change="readFile"
      /></label>
      <template v-else-if="tool.name === 'downloadFile'"
        ><Input v-model="text" label="下载内容" /><Button @click="download"
          >下载文本文件</Button
        ></template
      >
      <template v-else-if="tool.name === 'setInnerText'"
        ><Input v-model="text" label="写入文本" /><Button
          @click="
            execute(() => {
              if (textTarget) setInnerText(textTarget, text);
              return text;
            })
          "
          >写入元素</Button
        >
        <div ref="textTarget" class="auro-text-target"></div
      ></template>
      <template v-else-if="tool.name === 'addEvent'"
        ><button ref="eventButton" type="button" class="au-button">触发 click 事件</button
        ><Button
          @click="
            off?.();
            result = '监听已取消，再次点击不会累加';
          "
          >取消监听</Button
        ></template
      >
      <template v-else-if="tool.name === 'uncompressText'"
        ><Input v-model="text" label="原始文本" /><Button :loading="pending" @click="decompress"
          >压缩后解压</Button
        ></template
      >
      <template v-else-if="tool.name === 'createEventBus'"
        ><Input v-model="text" label="事件消息" /><Button @click="bus.emit('message', text)"
          >发送事件</Button
        ></template
      >
      <template v-else-if="tool.name === 'createPolling'"
        ><Space
          ><Button :disabled="running" @click="start">开始轮询</Button
          ><Button :disabled="!running" @click="stop">停止</Button></Space
        ></template
      >
      <template v-else-if="tool.name === 'usePolling'"
        ><Space
          ><Button :disabled="vuePolling.running.value" @click="vuePolling.start">开始轮询</Button
          ><Button :disabled="!vuePolling.running.value" @click="vuePolling.stop"
            >停止</Button
          ></Space
        ></template
      >
      <p v-else-if="tool.name === 'useMouse'">移动鼠标，下面会显示实时坐标。</p>
      <p v-else-if="tool.name === 'useWindowSize'">调整窗口大小，下面会同步更新宽高。</p>
    </div>
    <div class="auro-tool-result" :class="{ 'auro-tool-result--error': failed }">
      <span>运行结果</span>
      <pre role="status">{{ visibleResult || '等待操作' }}</pre>
    </div>
    <p v-if="tool.hint" class="auro-tool-hint">{{ tool.hint }}</p>
    <details class="auro-tool-call">
      <summary>调用示例</summary>
      <div class="auro-tool-call__toolbar">
        <span role="status">{{ copyStatus || codeLabel }}</span>
        <Button size="small" variant="ghost" @click="copyCode"
          ><Icon name="copy" :size="14" />复制代码</Button
        >
      </div>
      <pre><code>{{ code }}</code></pre>
      <p class="auro-tool-hint">函数签名</p>
      <pre><code>{{ tool.signature }}</code></pre>
    </details>
  </section>
</template>
