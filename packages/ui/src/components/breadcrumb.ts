import { defineComponent, h, type PropType } from 'vue';
import { Icon } from './icon.js';
import { installable } from './shared.js';

export interface BreadcrumbItem {
  key: string;
  label: string;
  href?: string;
  disabled?: boolean;
}
export const Breadcrumb = installable(
  defineComponent({
    name: 'AuBreadcrumb',
    props: {
      items: { type: Array as PropType<BreadcrumbItem[]>, default: () => [] },
      label: { type: String, default: '面包屑导航' },
    },
    emits: { select: (_item: BreadcrumbItem, _event: MouseEvent) => true },
    setup(props, { emit, slots }) {
      return () =>
        h('nav', { class: 'au-breadcrumb', 'aria-label': props.label }, [
          h(
            'ol',
            { class: 'au-breadcrumb__list' },
            props.items.map((item, index) => {
              const current = index === props.items.length - 1;
              const content = slots.item?.({ item, current }) ?? item.label;
              return h('li', { key: item.key, class: 'au-breadcrumb__item' }, [
                index
                  ? h(
                      'span',
                      { class: 'au-breadcrumb__separator', 'aria-hidden': 'true' },
                      slots.separator?.() ?? h(Icon, { name: 'chevron-right', size: 13 }),
                    )
                  : null,
                current || item.disabled
                  ? h(
                      'span',
                      {
                        class: ['au-breadcrumb__text', { 'au-breadcrumb__text--current': current }],
                        'aria-current': current ? 'page' : undefined,
                        'aria-disabled': !current && item.disabled ? 'true' : undefined,
                      },
                      content,
                    )
                  : h(
                      item.href ? 'a' : 'button',
                      {
                        class: 'au-breadcrumb__link',
                        type: item.href ? undefined : 'button',
                        href: item.href,
                        onClick: (event: MouseEvent) => emit('select', item, event),
                      },
                      content,
                    ),
              ]);
            }),
          ),
        ]);
    },
  }),
  'AuBreadcrumb',
);
