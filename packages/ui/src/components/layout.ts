import { defineComponent, h } from 'vue';
import { installable } from './shared.js';
export const Layout = installable(
  defineComponent({
    name: 'AuLayout',
    props: { sidebarWidth: { type: [Number, String], default: 220 } },
    setup(props, { slots }) {
      return () =>
        h('div', { class: 'au-layout' }, [
          slots.header ? h('header', { class: 'au-layout__header' }, slots.header()) : null,
          h('div', { class: 'au-layout__body' }, [
            slots.aside
              ? h(
                  'aside',
                  {
                    class: 'au-layout__aside',
                    style: {
                      '--au-layout-sidebar-width':
                        typeof props.sidebarWidth === 'number'
                          ? `${props.sidebarWidth}px`
                          : props.sidebarWidth,
                    },
                  },
                  slots.aside(),
                )
              : null,
            h('main', { class: 'au-layout__main' }, slots.default?.()),
          ]),
          slots.footer ? h('footer', { class: 'au-layout__footer' }, slots.footer()) : null,
        ]);
    },
  }),
  'AuLayout',
);
export { LayoutHeader } from './layout-header.js';
