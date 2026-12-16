import {
  defineComponent,
  h,
  ref,
  computed,
  watch,
  onMounted,
  onUnmounted,
  useId,
  nextTick,
  type PropType,
} from 'vue';
import { chevron } from '../internal/chevron.js';
import { installable } from './shared.js';

export interface CarouselItem {
  key: string;
  title: string;
  description?: string;
  image?: string;
}
const controlIcon = (kind: 'previous' | 'next' | 'pause' | 'play') =>
  kind === 'previous' || kind === 'next'
    ? chevron(kind === 'previous' ? 'left' : 'right', 20)
    : h(
        'svg',
        {
          width: 20,
          height: 20,
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': 1.8,
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
          'aria-hidden': 'true',
          focusable: 'false',
        },
        [
          h('path', {
            d: kind === 'pause' ? 'M9 6v12M15 6v12' : 'm9 5 10 7-10 7Z',
          }),
        ],
      );
export const Carousel = installable(
  defineComponent({
    name: 'AuCarousel',
    props: {
      items: { type: Array as PropType<CarouselItem[]>, default: () => [] },
      modelValue: { type: Number, default: undefined },
      autoplay: Boolean,
      interval: { type: Number, default: 4000 },
      label: { type: String, default: '内容轮播' },
      height: { type: [Number, String], default: 320 },
      effect: { type: String as PropType<'slide' | 'fade'>, default: 'slide' },
      loop: { type: Boolean, default: true },
      showArrows: { type: Boolean, default: true },
      showIndicators: { type: Boolean, default: true },
    },
    emits: { 'update:modelValue': (_index: number) => true, change: (_index: number) => true },
    setup(props, { emit, slots, expose }) {
      const id = useId();
      const root = ref<HTMLElement>();
      const internal = ref(0);
      const hovered = ref(false);
      const focused = ref(false);
      const hidden = ref(false);
      const reducedMotion = ref(false);
      const manuallyPaused = ref(false);
      const mounted = ref(false);
      let gesture: { id: number; x: number; y: number } | undefined;
      let media: MediaQueryList | undefined;
      let timer: ReturnType<typeof setTimeout> | undefined;
      const index = computed(() => {
        const value = props.modelValue ?? internal.value;
        return Number.isFinite(value)
          ? Math.max(0, Math.min(Math.trunc(value), Math.max(0, props.items.length - 1)))
          : 0;
      });
      const looping = computed(
        () =>
          props.loop && props.effect === 'slide' && props.items.length > 1 && !reducedMotion.value,
      );
      const position = ref(index.value + (looping.value ? 1 : 0));
      const instant = ref(false);
      let requested: { from: number; to: number; direction: number } | undefined;
      const snap = (value: number) => {
        instant.value = true;
        position.value = value;
        void nextTick(() => {
          void root.value?.offsetWidth;
          instant.value = false;
        });
      };
      watch(
        index,
        (value, previous) => {
          const request = requested;
          requested = undefined;
          if (looping.value && request?.from === previous && request.to === value) {
            if (previous === props.items.length - 1 && value === 0 && request.direction > 0) {
              position.value = props.items.length + 1;
              return;
            }
            if (previous === 0 && value === props.items.length - 1 && request.direction < 0) {
              position.value = 0;
              return;
            }
          }
          if (looping.value && (position.value === 0 || position.value === props.items.length + 1))
            snap(value + 1);
          else position.value = value + (looping.value ? 1 : 0);
        },
        { flush: 'sync' },
      );
      watch(
        () => [props.effect, props.loop, props.items.length, reducedMotion.value],
        () => snap(index.value + (looping.value ? 1 : 0)),
      );
      const trackSlides = computed(() => {
        const entries = props.items.map((item, itemIndex) => ({ item, itemIndex, clone: '' }));
        return looping.value
          ? [
              { ...entries[entries.length - 1], clone: 'before' },
              ...entries,
              { ...entries[0], clone: 'after' },
            ]
          : entries;
      });
      const paused = computed(
        () =>
          hovered.value ||
          focused.value ||
          hidden.value ||
          reducedMotion.value ||
          manuallyPaused.value,
      );
      const canPrevious = computed(() => props.items.length > 1 && (props.loop || index.value > 0));
      const canNext = computed(
        () => props.items.length > 1 && (props.loop || index.value < props.items.length - 1),
      );
      const go = (value: number) => {
        const length = props.items.length;
        if (!length || !Number.isFinite(value)) return;
        const next = props.loop
          ? ((Math.trunc(value) % length) + length) % length
          : Math.max(0, Math.min(Math.trunc(value), length - 1));
        if (next === index.value) return;
        requested = { from: index.value, to: next, direction: Math.trunc(value) - index.value };
        internal.value = next;
        emit('update:modelValue', next);
        emit('change', next);
      };
      const restart = () => {
        clearTimeout(timer);
        if (!mounted.value || !props.autoplay || paused.value || !canNext.value) return;
        const delay = Number.isFinite(props.interval) ? Math.max(100, props.interval) : 4000;
        timer = setTimeout(() => {
          go(index.value + 1);
          restart();
        }, delay);
      };
      watch(
        () => [
          props.autoplay,
          props.interval,
          props.items.length,
          props.loop,
          index.value,
          paused.value,
        ],
        restart,
      );
      watch(
        () => props.items.length,
        () => {
          if (internal.value >= props.items.length)
            internal.value = Math.max(0, props.items.length - 1);
        },
      );
      const visibility = () => {
        hidden.value = document.hidden;
      };
      const motion = () => {
        reducedMotion.value = media?.matches ?? false;
      };
      const setPaused = (value: boolean) => {
        manuallyPaused.value = value;
      };
      onMounted(() => {
        mounted.value = true;
        visibility();
        media = window.matchMedia?.('(prefers-reduced-motion: reduce)');
        motion();
        media?.addEventListener('change', motion);
        document.addEventListener('visibilitychange', visibility);
        restart();
      });
      onUnmounted(() => {
        mounted.value = false;
        clearTimeout(timer);
        media?.removeEventListener('change', motion);
        document.removeEventListener('visibilitychange', visibility);
      });
      expose({
        goTo: go,
        next: () => go(index.value + 1),
        previous: () => go(index.value - 1),
        pause: () => setPaused(true),
        play: () => setPaused(false),
      });
      return () =>
        h(
          'section',
          {
            ref: root,
            class: ['au-carousel', `au-carousel--${props.effect}`],
            style: {
              '--au-carousel-height':
                typeof props.height === 'number' ? `${props.height}px` : props.height,
            },
            role: 'region',
            'aria-roledescription': '轮播',
            'aria-label': props.label,
            onMouseenter: () => {
              hovered.value = true;
            },
            onMouseleave: () => {
              hovered.value = false;
            },
            onFocusin: () => {
              focused.value = true;
            },
            onFocusout: (event: FocusEvent) => {
              focused.value = !!root.value?.contains(event.relatedTarget as Node | null);
            },
            onKeydown: (event: KeyboardEvent) => {
              if (
                (event.target as HTMLElement).closest(
                  'input, textarea, select, [contenteditable]:not([contenteditable="false"])',
                )
              )
                return;
              const target =
                event.key === 'ArrowLeft'
                  ? index.value - 1
                  : event.key === 'ArrowRight'
                    ? index.value + 1
                    : event.key === 'Home'
                      ? 0
                      : event.key === 'End'
                        ? props.items.length - 1
                        : undefined;
              if (target !== undefined) {
                event.preventDefault();
                go(target);
              }
            },
          },
          [
            h(
              'div',
              {
                id,
                class: 'au-carousel__viewport',
                onPointerdown: (event: PointerEvent) => {
                  if (
                    event.pointerType === 'mouse' ||
                    event.isPrimary === false ||
                    props.items.length < 2 ||
                    (event.target as HTMLElement).closest(
                      'a, button, input, textarea, select, [contenteditable]',
                    )
                  )
                    return;
                  gesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
                },
                onPointerup: (event: PointerEvent) => {
                  if (!gesture || gesture.id !== event.pointerId) return;
                  const dx = event.clientX - gesture.x;
                  const dy = event.clientY - gesture.y;
                  gesture = undefined;
                  if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.3)
                    go(index.value + (dx < 0 ? 1 : -1));
                },
                onPointercancel: () => {
                  gesture = undefined;
                },
              },
              [
                props.items.length
                  ? h(
                      'div',
                      {
                        class: 'au-carousel__track',
                        onTransitionend: (event: TransitionEvent) => {
                          if (
                            event.target !== event.currentTarget ||
                            event.propertyName !== 'transform'
                          )
                            return;
                          if (
                            looping.value &&
                            (position.value === 0 || position.value === props.items.length + 1)
                          )
                            snap(index.value + 1);
                        },
                        style:
                          props.effect === 'slide'
                            ? {
                                transform: `translate3d(${-position.value * 100}%, 0, 0)`,
                                transition: instant.value ? 'none' : undefined,
                              }
                            : undefined,
                      },
                      trackSlides.value.map(({ item, itemIndex, clone }) =>
                        h(
                          'div',
                          {
                            id: clone ? undefined : `${id}-${itemIndex}`,
                            key: `${clone}:${item.key}`,
                            class: [
                              'au-carousel__slide',
                              {
                                'au-carousel__slide--active': !clone && itemIndex === index.value,
                                'au-carousel__slide--image': !!item.image,
                              },
                            ],
                            role: 'group',
                            'aria-roledescription': '幻灯片',
                            'aria-label': `${itemIndex + 1} / ${props.items.length}`,
                            'aria-hidden': !clone && itemIndex === index.value ? undefined : 'true',
                            inert: clone || itemIndex !== index.value ? true : undefined,
                          },
                          slots.default?.({ item, index: itemIndex }) ?? [
                            item.image
                              ? h('img', {
                                  class: 'au-carousel__image',
                                  src: item.image,
                                  alt: item.title,
                                  draggable: false,
                                  loading: clone || itemIndex === index.value ? 'eager' : 'lazy',
                                })
                              : null,
                            h('div', { class: 'au-carousel__caption' }, [
                              h('h3', {}, item.title),
                              item.description ? h('p', {}, item.description) : null,
                            ]),
                          ],
                        ),
                      ),
                    )
                  : h('div', { class: 'au-carousel__empty' }, slots.empty?.() ?? '暂无内容'),
                props.showArrows && props.items.length > 1
                  ? [
                      h(
                        'button',
                        {
                          class: 'au-carousel__arrow au-carousel__arrow--previous',
                          type: 'button',
                          disabled: !canPrevious.value,
                          'aria-label': '上一张',
                          'aria-controls': id,
                          onClick: () => go(index.value - 1),
                        },
                        controlIcon('previous'),
                      ),
                      h(
                        'button',
                        {
                          class: 'au-carousel__arrow au-carousel__arrow--next',
                          type: 'button',
                          disabled: !canNext.value,
                          'aria-label': '下一张',
                          'aria-controls': id,
                          onClick: () => go(index.value + 1),
                        },
                        controlIcon('next'),
                      ),
                    ]
                  : null,
              ],
            ),
            h('div', { class: 'au-carousel__footer' }, [
              h(
                'span',
                {
                  class: 'au-carousel__counter',
                  'aria-live': props.autoplay && !paused.value ? 'off' : 'polite',
                  'aria-atomic': 'true',
                },
                `${props.items.length ? index.value + 1 : 0} / ${props.items.length}`,
              ),
              props.showIndicators && props.items.length > 1
                ? h(
                    'div',
                    { class: 'au-carousel__indicators', role: 'group', 'aria-label': '选择幻灯片' },
                    props.items.map((item, itemIndex) =>
                      h(
                        'button',
                        {
                          key: item.key,
                          type: 'button',
                          class: [
                            'au-carousel__indicator',
                            { 'au-carousel__indicator--active': itemIndex === index.value },
                          ],
                          'aria-label': `第 ${itemIndex + 1} 张：${item.title}`,
                          'aria-current': itemIndex === index.value ? 'true' : undefined,
                          'aria-controls': `${id}-${itemIndex}`,
                          onClick: () => go(itemIndex),
                        },
                        [h('span', { 'aria-hidden': 'true' })],
                      ),
                    ),
                  )
                : null,
              props.autoplay
                ? h(
                    'button',
                    {
                      class: 'au-carousel__playback',
                      type: 'button',
                      'aria-label': manuallyPaused.value ? '继续播放' : '暂停播放',
                      'aria-pressed': manuallyPaused.value,
                      onClick: () => setPaused(!manuallyPaused.value),
                    },
                    controlIcon(manuallyPaused.value ? 'play' : 'pause'),
                  )
                : h('span', { class: 'au-carousel__footer-spacer', 'aria-hidden': 'true' }),
            ]),
          ],
        );
    },
  }),
  'AuCarousel',
);
