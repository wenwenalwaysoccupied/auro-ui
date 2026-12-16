import { ref, readonly, onMounted, onUnmounted, watch, type Ref } from 'vue';
export function useModalVisible(initial = false) {
  const visible = ref(initial);
  return {
    visible,
    open: () => {
      visible.value = true;
    },
    close: () => {
      visible.value = false;
    },
    toggle: () => {
      visible.value = !visible.value;
    },
  };
}
export function useNow(interval = 1000) {
  const now = ref(new Date());
  let timer: ReturnType<typeof setInterval> | undefined;
  onMounted(() => {
    timer = setInterval(() => {
      now.value = new Date();
    }, interval);
  });
  onUnmounted(() => clearInterval(timer));
  return readonly(now);
}
export function useTableSelection<Key extends string | number>() {
  const selected = ref<Key[]>([]) as Ref<Key[]>;
  return {
    selected,
    toggle(key: Key) {
      selected.value = selected.value.includes(key)
        ? selected.value.filter((item) => item !== key)
        : [...selected.value, key];
    },
    clear() {
      selected.value = [];
    },
  };
}
export function useTableList<T>(request: (signal: AbortSignal) => Promise<T[]>) {
  const data = ref<T[]>([]);
  const loading = ref(false);
  const error = ref<unknown>();
  let current: AbortController | undefined;
  const refresh = async () => {
    current?.abort();
    const controller = new AbortController();
    current = controller;
    loading.value = true;
    error.value = undefined;
    try {
      const result = await request(controller.signal);
      if (!controller.signal.aborted) data.value = result;
    } catch (value) {
      if (!controller.signal.aborted) error.value = value;
    } finally {
      if (current === controller) loading.value = false;
    }
  };
  onUnmounted(() => current?.abort());
  return { data, loading: readonly(loading), error: readonly(error), refresh };
}
export function useRouteActive(path: Ref<string>) {
  const active = ref(path.value);
  watch(path, (value) => {
    active.value = value;
  });
  return readonly(active);
}
