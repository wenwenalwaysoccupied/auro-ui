import {
  computed,
  defineComponent,
  h,
  onBeforeUnmount,
  ref,
  shallowRef,
  watch,
  type PropType,
} from 'vue';
import { Icon } from './icon.js';
import { installable } from './shared.js';

export type FileReceiverStatus = 'ready' | 'uploading' | 'success' | 'error' | 'canceled';
export interface FileReceiverItem {
  id: string;
  file: File;
  status: FileReceiverStatus;
  progress?: number;
  error?: string;
  result?: unknown;
}
export interface FileRejection {
  file: File;
  reason: 'type' | 'size' | 'limit' | 'duplicate';
  message: string;
}
export type FileUpload = (
  file: File,
  context: {
    signal: AbortSignal;
    onProgress: (percent: number) => void;
  },
) => unknown | Promise<unknown>;
export interface FileReceiverInstance {
  addFiles(files: File[]): void;
  start(): void;
  clear(): void;
}
const sizeText = (size: number) =>
  size < 1024
    ? `${size} B`
    : size < 1024 * 1024
      ? `${(size / 1024).toFixed(1)} KB`
      : `${(size / 1024 / 1024).toFixed(1)} MB`;
const positiveInteger = (value: number, fallback: number) =>
  Number.isFinite(value) && value >= 1 ? Math.floor(value) : fallback;
const accepts = (file: File, accept: string) => {
  const rules = accept
    .toLowerCase()
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
  return (
    !rules.length ||
    rules.some((rule) =>
      rule.startsWith('.')
        ? file.name.toLowerCase().endsWith(rule)
        : rule.endsWith('/*')
          ? file.type.toLowerCase().startsWith(rule.slice(0, -1))
          : file.type.toLowerCase() === rule,
    )
  );
};

export const FileReceiver = installable(
  defineComponent({
    name: 'AuFileReceiver',
    props: {
      label: { type: String, default: '添加文件' },
      accept: { type: String, default: '' },
      multiple: { type: Boolean, default: true },
      maxFiles: { type: Number, default: 5 },
      maxSize: { type: Number, default: 10 * 1024 * 1024 },
      concurrency: { type: Number, default: 2 },
      upload: { type: Function as PropType<FileUpload>, default: undefined },
      autoUpload: { type: Boolean, default: true },
      disabled: Boolean,
    },
    emits: {
      change: (_items: FileReceiverItem[]) => true,
      reject: (_rejections: FileRejection[]) => true,
      success: (_item: FileReceiverItem) => true,
      error: (_reason: unknown, _item: FileReceiverItem) => true,
    },
    setup(props, { emit, expose }) {
      const input = ref<HTMLInputElement>();
      const items = shallowRef<FileReceiverItem[]>([]);
      const dragging = ref(false);
      const rejections = shallowRef<FileRejection[]>([]);
      const active = new Map<string, AbortController>();
      let nextId = 0;
      let dragDepth = 0;
      let manual = false;
      let disposed = false;
      let pumping = false;
      const limit = computed(() => (props.multiple ? positiveInteger(props.maxFiles, 5) : 1));
      const maxSize = computed(() =>
        Number.isFinite(props.maxSize) && props.maxSize > 0 ? props.maxSize : 10 * 1024 * 1024,
      );
      const notify = () =>
        emit(
          'change',
          items.value.map((item) => ({ ...item })),
        );
      const update = (id: string, changes: Partial<FileReceiverItem>) => {
        items.value = items.value.map((item) => (item.id === id ? { ...item, ...changes } : item));
      };
      const run = async (item: FileReceiverItem) => {
        const upload = props.upload;
        if (!upload) return;
        const controller = new AbortController();
        active.set(item.id, controller);
        update(item.id, { status: 'uploading', error: undefined, progress: undefined });
        notify();
        const current = () =>
          !disposed && active.get(item.id) === controller && !controller.signal.aborted;
        try {
          if (!current()) return;
          const result = await upload(item.file, {
            signal: controller.signal,
            onProgress: (percent) => {
              if (!current() || !Number.isFinite(percent)) return;
              const previous = items.value.find((value) => value.id === item.id)?.progress ?? 0;
              update(item.id, { progress: Math.max(previous, Math.min(99, Math.max(0, percent))) });
            },
          });
          if (!current()) return;
          update(item.id, { status: 'success', progress: 100, result });
          emit('success', { ...items.value.find((value) => value.id === item.id)! });
          notify();
        } catch (reason) {
          if (!current()) return;
          update(item.id, {
            status: 'error',
            error: reason instanceof Error && reason.message ? reason.message : '上传失败，请重试',
          });
          emit('error', reason, { ...items.value.find((value) => value.id === item.id)! });
          notify();
        } finally {
          if (active.get(item.id) === controller) active.delete(item.id);
          if (!disposed) pump();
        }
      };
      const pump = () => {
        if (
          pumping ||
          disposed ||
          props.disabled ||
          !props.upload ||
          (!props.autoUpload && !manual)
        )
          return;
        pumping = true;
        try {
          for (const id of items.value.map((item) => item.id)) {
            if (disposed || props.disabled || active.size >= positiveInteger(props.concurrency, 2))
              break;
            const item = items.value.find((item) => item.id === id);
            if (item?.status === 'ready' && !active.has(id)) void run(item);
          }
        } finally {
          pumping = false;
        }
        if (!active.size && !items.value.some((item) => item.status === 'ready')) manual = false;
      };
      const addFiles = (files: File[]) => {
        if (disposed || props.disabled) return;
        const rejected: FileRejection[] = [];
        const added: FileReceiverItem[] = [];
        for (const file of files) {
          let reason: FileRejection['reason'] | undefined;
          let message = '';
          if (!accepts(file, props.accept)) {
            reason = 'type';
            message = '不支持此文件类型';
          } else if (file.size > maxSize.value) {
            reason = 'size';
            message = `文件不能超过 ${sizeText(maxSize.value)}`;
          } else if (
            [...items.value, ...added].some(
              (item) =>
                item.file.name === file.name &&
                item.file.size === file.size &&
                item.file.lastModified === file.lastModified,
            )
          ) {
            reason = 'duplicate';
            message = '文件已在列表中';
          } else if (items.value.length + added.length >= limit.value) {
            reason = 'limit';
            message = `最多添加 ${limit.value} 个文件`;
          }
          if (reason) rejected.push({ file, reason, message });
          else added.push({ id: `file-${++nextId}`, file, status: 'ready' });
        }
        rejections.value = rejected;
        if (added.length) {
          items.value = [...items.value, ...added];
          notify();
        }
        if (rejected.length)
          emit(
            'reject',
            rejected.map((item) => ({ ...item })),
          );
        pump();
      };
      const abort = (id: string) => {
        const controller = active.get(id);
        active.delete(id);
        controller?.abort();
      };
      const cancel = (id: string) => {
        if (props.disabled) return;
        abort(id);
        update(id, { status: 'canceled', progress: undefined });
        notify();
        pump();
      };
      const remove = (id: string) => {
        if (props.disabled) return;
        abort(id);
        items.value = items.value.filter((item) => item.id !== id);
        notify();
        pump();
      };
      const clear = () => {
        if (props.disabled || disposed) return;
        for (const id of active.keys()) abort(id);
        items.value = [];
        rejections.value = [];
        manual = false;
        notify();
      };
      const start = () => {
        if (!props.disabled) {
          manual = true;
          pump();
        }
      };
      const retry = (id: string) => {
        if (props.disabled || !props.upload) return;
        update(id, { status: 'ready', error: undefined, progress: undefined });
        manual = true;
        notify();
        pump();
      };
      watch(
        () => [props.disabled, props.upload],
        () => {
          for (const id of active.keys()) {
            abort(id);
            update(id, { status: 'canceled', progress: undefined });
          }
          dragging.value = false;
          dragDepth = 0;
          if (items.value.length) notify();
          pump();
        },
        { flush: 'sync' },
      );
      watch(() => [props.autoUpload, props.concurrency], pump);
      onBeforeUnmount(() => {
        disposed = true;
        for (const id of active.keys()) abort(id);
      });
      expose({ addFiles, start, clear } satisfies FileReceiverInstance);
      const fileDrag = (event: DragEvent) =>
        Array.from(event.dataTransfer?.types ?? []).includes('Files');
      return () =>
        h(
          'div',
          {
            class: ['au-file-receiver', { 'au-file-receiver--disabled': props.disabled }],
            onPaste: (event: ClipboardEvent) => {
              if (props.disabled || !event.clipboardData?.files.length) return;
              event.preventDefault();
              addFiles(Array.from(event.clipboardData.files));
            },
          },
          [
            h(
              'div',
              {
                class: [
                  'au-file-receiver__dropzone',
                  { 'au-file-receiver__dropzone--active': dragging.value },
                ],
                role: 'group',
                'aria-label': props.label,
                'aria-disabled': props.disabled,
                tabindex: props.disabled ? -1 : 0,
                onDragenter: (event: DragEvent) => {
                  if (!props.disabled && fileDrag(event)) {
                    event.preventDefault();
                    dragDepth++;
                    dragging.value = true;
                  }
                },
                onDragover: (event: DragEvent) => {
                  if (fileDrag(event)) {
                    event.preventDefault();
                    if (event.dataTransfer)
                      event.dataTransfer.dropEffect = props.disabled ? 'none' : 'copy';
                  }
                },
                onDragleave: (event: DragEvent) => {
                  if (fileDrag(event)) {
                    dragDepth = Math.max(0, dragDepth - 1);
                    dragging.value = dragDepth > 0;
                  }
                },
                onDrop: (event: DragEvent) => {
                  if (!fileDrag(event)) return;
                  event.preventDefault();
                  dragging.value = false;
                  dragDepth = 0;
                  if (!props.disabled) addFiles(Array.from(event.dataTransfer?.files ?? []));
                },
                onKeydown: (event: KeyboardEvent) => {
                  if (
                    event.target === event.currentTarget &&
                    ['Enter', ' '].includes(event.key) &&
                    !props.disabled
                  ) {
                    event.preventDefault();
                    input.value?.click();
                  }
                },
              },
              [
                h(Icon, { name: 'attachment', size: 22 }),
                h('div', { class: 'au-file-receiver__intro' }, [
                  h('strong', {}, props.label),
                  h('span', {}, '拖入文件，或聚焦后粘贴'),
                ]),
                h(
                  'button',
                  {
                    type: 'button',
                    class: 'au-file-receiver__choose',
                    disabled: props.disabled,
                    onClick: () => input.value?.click(),
                  },
                  '选择文件',
                ),
                h('input', {
                  ref: input,
                  type: 'file',
                  class: 'au-file-receiver__input',
                  'aria-label': props.label,
                  disabled: props.disabled,
                  accept: props.accept || undefined,
                  multiple: props.multiple,
                  onChange: (event: Event) => {
                    const element = event.target as HTMLInputElement;
                    addFiles(Array.from(element.files ?? []));
                    element.value = '';
                  },
                }),
              ],
            ),
            items.value.length
              ? h(
                  'ul',
                  { class: 'au-file-receiver__list', 'aria-label': '文件列表' },
                  items.value.map((item) =>
                    h('li', { key: item.id, class: 'au-file-receiver__item' }, [
                      h(Icon, {
                        name: item.status === 'success' ? 'check-circle' : 'file',
                        size: 18,
                      }),
                      h('div', { class: 'au-file-receiver__details' }, [
                        h(
                          'span',
                          { class: 'au-file-receiver__name', title: item.file.name },
                          item.file.name,
                        ),
                        h(
                          'span',
                          {
                            class: [
                              'au-file-receiver__status',
                              { 'au-file-receiver__status--error': item.status === 'error' },
                            ],
                            role: 'status',
                          },
                          `${sizeText(item.file.size)} · ${item.status === 'ready' ? (props.upload ? '等待上传' : '已添加') : item.status === 'uploading' ? (item.progress === undefined ? '上传中…' : `上传中 ${Math.floor(item.progress)}%`) : item.status === 'success' ? '上传完成' : item.status === 'canceled' ? '已取消' : item.error}`,
                        ),
                        item.status === 'uploading' && item.progress !== undefined
                          ? h('progress', {
                              class: 'au-file-receiver__progress',
                              max: 100,
                              value: item.progress,
                              'aria-label': `${item.file.name}上传进度`,
                            })
                          : null,
                      ]),
                      item.status === 'uploading' || (item.status === 'ready' && props.upload)
                        ? h(
                            'button',
                            {
                              type: 'button',
                              class: 'au-file-receiver__action',
                              disabled: props.disabled,
                              'aria-label': `取消上传${item.file.name}`,
                              onClick: () => cancel(item.id),
                            },
                            '取消',
                          )
                        : null,
                      ['error', 'canceled'].includes(item.status) && props.upload
                        ? h(
                            'button',
                            {
                              type: 'button',
                              class: 'au-file-receiver__action',
                              disabled: props.disabled,
                              'aria-label': `重试${item.file.name}`,
                              onClick: () => retry(item.id),
                            },
                            '重试',
                          )
                        : null,
                      h(
                        'button',
                        {
                          type: 'button',
                          class: 'au-file-receiver__remove',
                          disabled: props.disabled,
                          'aria-label': `移除${item.file.name}`,
                          onClick: () => remove(item.id),
                        },
                        h(Icon, { name: 'close', size: 14 }),
                      ),
                    ]),
                  ),
                )
              : null,
            rejections.value.length
              ? h(
                  'ul',
                  { class: 'au-file-receiver__rejections', role: 'alert' },
                  rejections.value.map((item) =>
                    h('li', {}, [
                      h('span', { title: item.file.name }, item.file.name),
                      `：${item.message}`,
                    ]),
                  ),
                )
              : null,
            props.upload && !props.autoUpload && items.value.some((item) => item.status === 'ready')
              ? h(
                  'button',
                  {
                    type: 'button',
                    class: 'au-file-receiver__choose',
                    disabled: props.disabled,
                    onClick: start,
                  },
                  '开始上传',
                )
              : null,
          ],
        );
    },
  }),
  'AuFileReceiver',
);
