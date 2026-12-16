import { nextTick, onBeforeUnmount, ref, watch, type Ref } from 'vue';

interface DialogLayer {
  element: Ref<HTMLElement | undefined>;
  restore: HTMLElement | null;
  top: Ref<boolean>;
  container?: HTMLElement;
}
const layers: DialogLayer[] = [];
let overflow = '';
let sequence = 0;
const focusableSelector =
  'button, input:not([type="hidden"]), select, textarea, a[href], [tabindex], [contenteditable="true"]';

function focusable(element: HTMLElement) {
  return Array.from(element.querySelectorAll<HTMLElement>(focusableSelector)).filter((item) => {
    const style = getComputedStyle(item);
    return (
      item.tabIndex >= 0 &&
      !item.matches(':disabled') &&
      !item.closest('[hidden], [inert], [aria-hidden="true"]') &&
      style.display !== 'none' &&
      style.visibility !== 'hidden'
    );
  });
}

/** One focus owner and one body scroll lock for the whole dialog stack. */
export function useDialogLayer(open: () => boolean, escape: () => void) {
  const element = ref<HTMLElement>();
  const order = ref(0);
  const top = ref(false);
  const layer: DialogLayer = { element, restore: null, top };
  let active = false;
  let revision = 0;
  const isTop = () => layers.at(-1) === layer;
  const keydown = (event: KeyboardEvent) => {
    if (!isTop() || !element.value) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      escape();
    }
    if (event.key !== 'Tab') return;
    const items = focusable(element.value);
    const first = items[0];
    const last = items.at(-1);
    const current = document.activeElement;
    if (!first) {
      event.preventDefault();
      element.value.focus();
    } else if (
      event.shiftKey &&
      (current === first || current === element.value || !element.value.contains(current))
    ) {
      event.preventDefault();
      last?.focus();
    } else if (
      !event.shiftKey &&
      (current === last || current === element.value || !element.value.contains(current))
    ) {
      event.preventDefault();
      first.focus();
    }
  };
  const focusin = (event: FocusEvent) => {
    if (isTop() && element.value && !element.value.contains(event.target as Node))
      element.value.focus();
  };
  const release = () => {
    revision++;
    if (!active) return;
    const wasTop = isTop();
    active = false;
    const index = layers.indexOf(layer);
    layers.splice(index, 1);
    top.value = false;
    if (layers.length) {
      const remaining = layers.at(-1)!;
      remaining.top.value = true;
      remaining.element.value?.removeAttribute('inert');
      remaining.element.value?.removeAttribute('aria-hidden');
    }
    // If a lower dialog disappears first, skip its disconnected restore target later.
    for (const remaining of layers) {
      if ((layer.element.value ?? layer.container)?.contains(remaining.restore))
        remaining.restore = layer.restore;
    }
    document.removeEventListener('keydown', keydown, true);
    document.removeEventListener('focusin', focusin);
    if (!layers.length) {
      document.body.style.overflow = overflow;
      sequence = 0;
    }
    if (wasTop) {
      const top = layers.at(-1);
      const target = layer.restore;
      if (target?.isConnected && (!top || top.element.value?.contains(target))) target.focus();
      else top?.element.value?.focus();
    }
  };
  watch(
    open,
    async (value) => {
      if (typeof document === 'undefined') return;
      if (!value) {
        release();
        return;
      }
      if (active) return;
      active = true;
      const currentRevision = ++revision;
      layer.restore = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      if (!layers.length) overflow = document.body.style.overflow;
      for (const existing of layers) existing.top.value = false;
      layers.push(layer);
      top.value = true;
      order.value = ++sequence;
      document.body.style.overflow = 'hidden';
      document.addEventListener('keydown', keydown, true);
      document.addEventListener('focusin', focusin);
      await nextTick();
      if (active && currentRevision === revision) {
        layer.container = element.value;
        if (isTop()) element.value?.focus();
      }
    },
    { immediate: true, flush: 'post' },
  );
  onBeforeUnmount(release);
  return { element, order, isTop, top };
}
