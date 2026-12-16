import { defineComponent, h } from 'vue';
import { installable } from './shared.js';
export const LayoutHeader = installable(
  defineComponent({
    name: 'AuLayoutHeader',
    setup(_, { slots }) {
      return () => h('div', { class: 'au-layout-header' }, slots.default?.());
    },
  }),
  'AuLayoutHeader',
);
