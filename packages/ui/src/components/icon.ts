import { defineComponent, h } from 'vue';
import { installable } from './shared.js';
export const iconPaths = {
  arrow: 'm9 5 7 7-7 7',
  check: 'm5 12 4 4L19 6',
  close: 'm6 6 12 12M6 18 18 6',
  search: 'm21 21-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
  plus: 'M12 5v14M5 12h14',
  copy: 'M9 9h12v12H9zM15 5V2H2v13h3',
  moon: 'M20 14A8 8 0 0 1 10 4 9 9 0 1 0 20 14',
  sun: 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  code: 'm8 6-6 6 6 6m8-12 6 6-6 6m-2-14-4 16',
} as const;
export const Icon = installable(
  defineComponent({
    name: 'AuIcon',
    props: {
      name: { type: String, default: 'plus' },
      size: { type: [Number, String], default: 18 },
      label: { type: String, default: undefined },
    },
    setup(props) {
      return () =>
        h(
          'svg',
          {
            class: 'au-icon',
            width: props.size,
            height: props.size,
            viewBox: '0 0 24 24',
            fill: 'none',
            stroke: 'currentColor',
            'stroke-width': 1.7,
            'stroke-linecap': 'round',
            'stroke-linejoin': 'round',
            role: props.label ? 'img' : undefined,
            'aria-label': props.label,
            'aria-hidden': props.label ? undefined : 'true',
          },
          [h('path', { d: iconPaths[props.name as keyof typeof iconPaths] ?? iconPaths.plus })],
        );
    },
  }),
  'AuIcon',
);
