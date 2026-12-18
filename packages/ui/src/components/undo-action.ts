import {
  computed,
  defineComponent,
  h,
  nextTick,
  onBeforeUnmount,
  ref,
  watch,
  type PropType,
} from 'vue';
import { Icon } from './icon.js';
import { installable } from './shared.js';

export type UndoActionRun = (context: { signal: AbortSignal }) => unknown | Promise<unknown>;
export type UndoActionState = 'idle' | 'waiting' | 'running' | 'error' | 'success';
export interface UndoActionInstance {
  start(): void;
  undo(): void;
}

export const UndoAction = installable(
  defineComponent({
    name: 'AuUndoAction',
    props: {
      action: { type: Function as PropType<UndoActionRun>, required: true },
      label: { type: String, default: '删除' },
      message: { type: String, default: '即将执行，可在倒计时结束前撤销' },
      duration: { type: Number, default: 5000 },
      disabled: Boolean,
    },
    emits: {
      start: () => true,
      undo: () => true,
      success: (_result: unknown) => true,
      error: (_reason: unknown) => true,
      'state-change': (_state: UndoActionState) => true,
    },
    setup(props, { emit, expose }) {
      const state = ref<UndoActionState>('idle');
      const remaining = ref(0);
      const error = ref('');
      const trigger = ref<HTMLButtonElement>();
      let timer: ReturnType<typeof setTimeout> | undefined;
      let ticker: ReturnType<typeof setInterval> | undefined;
      let controller: AbortController | undefined;
      let revision = 0;
      let deadline = 0;
      const duration = computed(() =>
        Number.isFinite(props.duration) ? Math.max(0, Math.min(86400000, props.duration)) : 5000,
      );
      const setState = (value: UndoActionState) => {
        state.value = value;
        emit('state-change', value);
      };
      const stopTimers = () => {
        clearTimeout(timer);
        clearInterval(ticker);
        timer = undefined;
        ticker = undefined;
      };
      const reset = () => {
        revision++;
        stopTimers();
        controller?.abort();
        controller = undefined;
        error.value = '';
        remaining.value = 0;
        state.value = 'idle';
      };
      const restoreFocus = () => {
        void nextTick(() => trigger.value?.focus());
      };
      const run = async () => {
        if (props.disabled || !['waiting', 'error'].includes(state.value)) return;
        const current = ++revision;
        stopTimers();
        error.value = '';
        const abort = new AbortController();
        controller = abort;
        const action = props.action;
        setState('running');
        if (current !== revision || abort.signal.aborted) return;
        try {
          const result = await action({ signal: abort.signal });
          if (current !== revision || abort.signal.aborted) return;
          controller = undefined;
          setState('success');
          emit('success', result);
          restoreFocus();
        } catch (reason) {
          if (current !== revision || abort.signal.aborted) return;
          controller = undefined;
          error.value =
            reason instanceof Error && reason.message ? reason.message : '操作失败，请重试';
          setState('error');
          emit('error', reason);
        }
      };
      const start = () => {
        if (props.disabled || state.value === 'waiting' || state.value === 'running') return;
        reset();
        const current = revision;
        deadline = Date.now() + duration.value;
        remaining.value = Math.ceil(duration.value / 1000);
        setState('waiting');
        emit('start');
        if (current !== revision) return;
        timer = setTimeout(() => void run(), duration.value);
        ticker = setInterval(() => {
          remaining.value = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
        }, 100);
      };
      const undo = () => {
        if (props.disabled || state.value !== 'waiting' || Date.now() >= deadline) return;
        reset();
        emit('state-change', 'idle');
        emit('undo');
        restoreFocus();
      };
      watch(
        () => [props.disabled, props.action],
        () => {
          const changed = state.value !== 'idle';
          reset();
          if (changed) emit('state-change', 'idle');
        },
        { flush: 'sync' },
      );
      onBeforeUnmount(reset);
      expose({ start, undo } satisfies UndoActionInstance);
      return () =>
        h('div', { class: 'au-undo-action', 'aria-busy': state.value === 'running' }, [
          h(
            'button',
            {
              ref: trigger,
              type: 'button',
              class: 'au-undo-action__trigger',
              disabled: props.disabled || state.value === 'waiting' || state.value === 'running',
              onClick: start,
            },
            props.label,
          ),
          state.value === 'waiting'
            ? h('div', { class: 'au-undo-action__notice' }, [
                h('span', { role: 'status' }, props.message),
                h(
                  'span',
                  { class: 'au-undo-action__countdown', 'aria-hidden': 'true' },
                  `${remaining.value}s`,
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    class: 'au-undo-action__undo',
                    disabled: props.disabled,
                    onClick: undo,
                  },
                  [h(Icon, { name: 'undo', size: 15 }), '撤销'],
                ),
              ])
            : state.value === 'running'
              ? h('span', { class: 'au-undo-action__status', role: 'status' }, '正在执行…')
              : state.value === 'error'
                ? h('div', { class: 'au-undo-action__failure' }, [
                    h('span', { role: 'alert' }, error.value),
                    h(
                      'button',
                      {
                        type: 'button',
                        class: 'au-undo-action__undo',
                        disabled: props.disabled,
                        onClick: () => void run(),
                      },
                      '重试',
                    ),
                  ])
                : state.value === 'success'
                  ? h('span', { class: 'au-undo-action__status', role: 'status' }, '操作完成')
                  : null,
        ]);
    },
  }),
  'AuUndoAction',
);
