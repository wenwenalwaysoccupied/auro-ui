import { h } from 'vue';
export function chevron(direction: 'left' | 'right' | 'down', size = 16) {
  return h(
    'svg',
    {
      width: size,
      height: size,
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
        d:
          direction === 'left'
            ? 'm14 6-6 6 6 6'
            : direction === 'right'
              ? 'm10 6 6 6-6 6'
              : 'm6 9 6 6 6-6',
      }),
    ],
  );
}
