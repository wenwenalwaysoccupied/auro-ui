import { defineComponent, h, type PropType } from 'vue';
import { installable } from './shared.js';
export type TagTone = 'neutral' | 'success' | 'warning' | 'danger';
export const Tag = installable(
  defineComponent({
    name: 'AuTag',
    props: { tone: { type: String as PropType<TagTone>, default: 'neutral' }, closable: Boolean },
    emits: { close: () => true },
    setup(props, { emit, slots }) {
      return () =>
        h('span', { class: ['au-tag', `au-tag--${props.tone}`] }, [
          slots.default?.(),
          props.closable
            ? h(
                'button',
                {
                  type: 'button',
                  class: 'au-tag__close',
                  'aria-label': '删除标签',
                  onClick: () => emit('close'),
                },
                '×',
              )
            : null,
        ]);
    },
  }),
  'AuTag',
);
export const Tags = Tag;
