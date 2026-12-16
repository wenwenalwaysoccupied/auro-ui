export type EventMap = Record<string, unknown>;
export function createEventBus<Events extends EventMap>() {
  const listeners = new Map<keyof Events, Set<(value: never) => void>>();
  function on<Key extends keyof Events>(
    event: Key,
    callback: (value: Events[Key]) => void,
  ): () => void {
    const set = listeners.get(event) ?? new Set();
    set.add(callback as (value: never) => void);
    listeners.set(event, set);
    return () => {
      set.delete(callback as (value: never) => void);
      if (!set.size) listeners.delete(event);
    };
  }
  return {
    on,
    emit<Key extends keyof Events>(event: Key, value: Events[Key]) {
      for (const listener of [...(listeners.get(event) ?? [])]) listener(value as never);
    },
    clear() {
      listeners.clear();
    },
  };
}
export interface PollingOptions<T> {
  interval?: number;
  onResult?: (result: T) => void;
  onError?: (error: unknown) => void;
}
export function createPolling<T>(
  task: (signal: AbortSignal) => T | Promise<T>,
  options: PollingOptions<T> = {},
) {
  const interval = options.interval ?? 1000;
  if (!Number.isFinite(interval) || interval < 0)
    throw new RangeError('Interval must be non-negative');
  let controller: AbortController | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const stop = () => {
    controller?.abort();
    controller = undefined;
    clearTimeout(timer);
  };
  const start = () => {
    if (controller) return;
    const current = new AbortController();
    controller = current;
    const run = async () => {
      try {
        const result = await task(current.signal);
        if (!current.signal.aborted) options.onResult?.(result);
      } catch (error) {
        if (!current.signal.aborted) options.onError?.(error);
      } finally {
        if (!current.signal.aborted)
          timer = setTimeout(() => {
            void run();
          }, interval);
      }
    };
    void run();
  };
  return {
    start,
    stop,
    get running() {
      return !!controller;
    },
  };
}
