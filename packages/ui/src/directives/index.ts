import type { ObjectDirective } from 'vue';
export const focus: ObjectDirective<HTMLElement, boolean | undefined> = {
  mounted(element, binding) {
    if (binding.value !== false) element.focus();
  },
};
const frames = new WeakMap<HTMLElement, number>();
export const autoScroll: ObjectDirective<HTMLElement, number | boolean> = {
  mounted(element, binding) {
    if (binding.value === false) return;
    const speed = typeof binding.value === 'number' ? binding.value : 20;
    let last = 0;
    const tick = (time: number) => {
      if (last) {
        element.scrollTop += ((time - last) * speed) / 1000;
        if (element.scrollTop + element.clientHeight >= element.scrollHeight) element.scrollTop = 0;
      }
      last = time;
      frames.set(element, requestAnimationFrame(tick));
    };
    frames.set(element, requestAnimationFrame(tick));
  },
  unmounted(element) {
    const frame = frames.get(element);
    if (frame !== undefined) cancelAnimationFrame(frame);
    frames.delete(element);
  },
};
