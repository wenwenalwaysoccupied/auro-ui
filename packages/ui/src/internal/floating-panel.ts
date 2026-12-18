import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue';

/** Shared viewport positioning and lifecycle for click-open floating controls. */
export function useFloatingPanel(
  isDisabled: () => boolean,
  options: { width?: number; maxHeight?: number } = {},
) {
  const anchor = ref<HTMLElement>();
  const panel = ref<HTMLElement>();
  const open = ref(false);
  const position = ref({ left: '0px', top: '0px', minWidth: '0px', maxHeight: '300px' });
  let observer: ResizeObserver | undefined;
  const close = (restore = false) => {
    open.value = false;
    if (restore) anchor.value?.focus();
  };
  const update = () => {
    if (!open.value || !anchor.value) return;
    const rect = anchor.value.getBoundingClientRect();
    let parent = anchor.value.parentElement;
    while (parent) {
      const style = getComputedStyle(parent);
      const bounds = parent.getBoundingClientRect();
      if (
        (/auto|scroll|hidden|clip/.test(style.overflowX) &&
          (rect.right <= bounds.left || rect.left >= bounds.right)) ||
        (/auto|scroll|hidden|clip/.test(style.overflowY) &&
          (rect.bottom <= bounds.top || rect.top >= bounds.bottom))
      ) {
        close();
        return;
      }
      parent = parent.parentElement;
    }
    if (rect.bottom <= 0 || rect.top >= innerHeight || rect.right <= 0 || rect.left >= innerWidth) {
      close();
      return;
    }
    const width = Math.min(
      options.width ?? Math.max(rect.width, panel.value?.offsetWidth ?? 0, 180),
      innerWidth - 16,
    );
    const below = innerHeight - rect.bottom - 12;
    const above = rect.top - 12;
    const preferredHeight = options.maxHeight ?? 260;
    const upward =
      below < Math.min(panel.value?.scrollHeight ?? preferredHeight, preferredHeight) &&
      above > below;
    const maxHeight = Math.max(0, Math.min(options.maxHeight ?? 320, upward ? above : below));
    const height = Math.min(panel.value?.offsetHeight ?? maxHeight, maxHeight);
    position.value = {
      left: `${Math.max(8, Math.min(rect.left, innerWidth - width - 8))}px`,
      top: `${upward ? Math.max(8, rect.top - height - 6) : rect.bottom + 6}px`,
      minWidth: options.width ? '0px' : `${Math.min(Math.max(rect.width, 180), innerWidth - 16)}px`,
      maxHeight: `${maxHeight}px`,
    };
  };
  const show = async () => {
    if (isDisabled()) return;
    open.value = true;
    await nextTick();
    update();
  };
  const outside = (event: PointerEvent) => {
    if (
      !anchor.value?.contains(event.target as Node) &&
      !panel.value?.contains(event.target as Node)
    )
      close();
  };
  const focus = (event: FocusEvent) => {
    if (
      open.value &&
      !anchor.value?.contains(event.target as Node) &&
      !panel.value?.contains(event.target as Node)
    )
      close();
  };
  const escape = (event: KeyboardEvent) => {
    if (open.value && event.key === 'Tab' && panel.value?.contains(event.target as Node)) {
      // Return to the trigger before the browser advances to the next control.
      close(true);
      return;
    }
    if (
      open.value &&
      event.key === 'Escape' &&
      (anchor.value?.contains(event.target as Node) || panel.value?.contains(event.target as Node))
    ) {
      event.preventDefault();
      event.stopPropagation();
      close(true);
    }
  };
  watch(isDisabled, (value) => {
    if (value) close();
  });
  onMounted(() => {
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', focus);
    document.addEventListener('keydown', escape);
    window.addEventListener('scroll', update, { capture: true, passive: true });
    window.addEventListener('resize', update);
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(update);
      if (anchor.value) observer.observe(anchor.value);
    }
  });
  // A filtered list can change height while opening above its trigger.
  watch(
    panel,
    (element, previous) => {
      if (previous) observer?.unobserve(previous);
      if (element) {
        observer?.observe(element);
        update();
      }
    },
    { flush: 'post' },
  );
  onUnmounted(() => {
    observer?.disconnect();
    document.removeEventListener('pointerdown', outside);
    document.removeEventListener('focusin', focus);
    document.removeEventListener('keydown', escape);
    window.removeEventListener('scroll', update, true);
    window.removeEventListener('resize', update);
  });
  return { anchor, panel, open, position, show, close };
}
