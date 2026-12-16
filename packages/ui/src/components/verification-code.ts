import { defineComponent, h, ref, onMounted } from 'vue';
import { installable } from './shared.js';
/** Visual demo challenge only. This component is not a security CAPTCHA. */
export const VerificationCode = installable(
  defineComponent({
    name: 'AuVerificationCode',
    props: {
      length: { type: Number, default: 4 },
      showLines: { type: Boolean, default: true },
      showDots: { type: Boolean, default: true },
    },
    emits: { change: (_value: string) => true },
    setup(props, { emit, expose }) {
      const code = ref('');
      const artwork = ref<{
        width: number;
        dots: { x: number; y: number; radius: number }[];
        lines: string[];
        letters: { value: string; x: number; y: number; angle: number; color: string }[];
      }>({ width: 144, dots: [], lines: [], letters: [] });
      const refresh = () => {
        const length = Number.isFinite(props.length)
          ? Math.min(8, Math.max(1, Math.trunc(props.length)))
          : 4;
        const bytes = crypto.getRandomValues(new Uint8Array(256));
        let cursor = 0;
        const random = (min: number, max: number) => min + (bytes[cursor++] / 255) * (max - min);
        code.value = Array.from(bytes.slice(0, length), (value) => String(value % 10)).join('');
        cursor = length;
        const width = length * 28 + 32;
        const colors = ['#344c69', '#4f6180', '#366e72', '#6a547a'];
        artwork.value = {
          width,
          dots: Array.from({ length: length * 7 }, () => ({
            x: random(4, width - 4),
            y: random(4, 60),
            radius: random(0.7, 1.5),
          })),
          lines: Array.from(
            { length: 4 },
            () =>
              `M 0 ${random(10, 54)} Q ${width / 2} ${random(0, 64)} ${width} ${random(10, 54)}`,
          ),
          letters: [...code.value].map((value, index) => ({
            value,
            x: 30 + index * 28,
            y: random(39, 46),
            angle: random(-18, 18),
            color: colors[Math.floor(random(0, colors.length - 0.01))],
          })),
        };
        emit('change', code.value);
      };
      expose({ refresh, validate: (value: string) => !!code.value && code.value === value.trim() });
      onMounted(refresh);
      return () =>
        h(
          'button',
          {
            type: 'button',
            class: 'au-verification-code',
            'aria-label': '刷新演示验证码',
            title: '仅演示用途，生产环境需服务端验证码',
            onClick: refresh,
          },
          h(
            'svg',
            {
              width: artwork.value.width,
              height: 64,
              viewBox: `0 0 ${artwork.value.width} 64`,
              'aria-hidden': 'true',
              focusable: 'false',
            },
            [
              props.showDots
                ? h(
                    'g',
                    { class: 'au-verification-code__dots', fill: '#7893ac' },
                    artwork.value.dots.map((dot) =>
                      h('circle', { cx: dot.x, cy: dot.y, r: dot.radius }),
                    ),
                  )
                : null,
              props.showLines
                ? h(
                    'g',
                    {
                      class: 'au-verification-code__lines',
                      fill: 'none',
                      stroke: '#7c96ad',
                      'stroke-width': 1.2,
                    },
                    artwork.value.lines.map((d) => h('path', { d })),
                  )
                : null,
              ...artwork.value.letters.map((letter) =>
                h(
                  'text',
                  {
                    x: letter.x,
                    y: letter.y,
                    fill: letter.color,
                    'text-anchor': 'middle',
                    transform: `rotate(${letter.angle} ${letter.x} ${letter.y})`,
                  },
                  letter.value,
                ),
              ),
              !code.value ? h('text', { x: 24, y: 43 }, '····') : null,
            ],
          ),
        );
    },
  }),
  'AuVerificationCode',
);
