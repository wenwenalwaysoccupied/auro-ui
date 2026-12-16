import { onMounted, onUnmounted, readonly, ref } from 'vue';
import { createPolling, type PollingOptions } from '../core/events.js';
export function useMouse() {
  const x = ref(0);
  const y = ref(0);
  const update = (event: MouseEvent) => {
    x.value = event.clientX;
    y.value = event.clientY;
  };
  onMounted(() => window.addEventListener('mousemove', update, { passive: true }));
  onUnmounted(() => window.removeEventListener('mousemove', update));
  return { x: readonly(x), y: readonly(y) };
}
export function useWindowSize() {
  const width = ref(0);
  const height = ref(0);
  const update = () => {
    width.value = window.innerWidth;
    height.value = window.innerHeight;
  };
  onMounted(() => {
    update();
    window.addEventListener('resize', update, { passive: true });
  });
  onUnmounted(() => window.removeEventListener('resize', update));
  return { width: readonly(width), height: readonly(height) };
}
export function usePolling<T>(
  task: (signal: AbortSignal) => Promise<T> | T,
  options: PollingOptions<T> & { immediate?: boolean } = {},
) {
  const data = ref<T>();
  const error = ref<unknown>();
  const running = ref(false);
  const polling = createPolling(task, {
    ...options,
    onResult(result) {
      data.value = result;
      error.value = undefined;
      options.onResult?.(result);
    },
    onError(value) {
      error.value = value;
      options.onError?.(value);
    },
  });
  const start = () => {
    polling.start();
    running.value = true;
  };
  const stop = () => {
    polling.stop();
    running.value = false;
  };
  onMounted(() => {
    if (options.immediate !== false) start();
  });
  onUnmounted(stop);
  return { data: readonly(data), error: readonly(error), running: readonly(running), start, stop };
}
