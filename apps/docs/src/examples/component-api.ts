import { commonComponentApi } from './common-component-api';
export interface ApiProp {
  name: string;
  type: string;
  default: string;
  description: string;
}
export interface ApiMember {
  name: string;
  signature: string;
  description: string;
}
export interface ApiType {
  name: string;
  fields: ApiMember[];
}
export interface ComponentApi {
  props: ApiProp[];
  events?: ApiMember[];
  slots?: ApiMember[];
  methods?: ApiMember[];
  notes?: string[];
  types?: ApiType[];
}
const prop = (name: string, type: string, defaultValue: string, description: string): ApiProp => ({
  name,
  type,
  default: defaultValue,
  description,
});
const member = (name: string, signature: string, description: string): ApiMember => ({
  name,
  signature,
  description,
});
const menuType: ApiType = {
  name: 'MenuItem',
  fields: [
    member('key', 'string', '唯一标识；整棵菜单树内不能重复，用于选中值与展开状态。'),
    member('label', 'string', '显示的菜单文字，同时作为子菜单的可访问名称。'),
    member('disabled', 'boolean = false', '禁用条目，不响应选择或展开操作。'),
    member('children', 'MenuItem[]', '子条目；非空数组会将当前条目作为分组，不直接触发 select。'),
  ],
};
const menuProps = [
  prop(
    'items',
    'MenuItem[]',
    '[]',
    '菜单数据，支持多层 children。每个 key 必须唯一；结构见 MenuItem。',
  ),
  prop(
    'modelValue',
    'string',
    "''",
    '当前选中条目的 key，使用 v-model 双向绑定。选择叶子条目才更新。',
  ),
];
const menuEvents = [
  member('update:modelValue', '(key: string)', '点击或键盘激活可用叶子条目时触发，传出其 key。'),
  member(
    'select',
    '(item: MenuItem)',
    '选择叶子条目时触发，传出完整条目；父分组和禁用项不会触发。',
  ),
];
const tableTypes: ApiType[] = [
  {
    name: 'TableColumn',
    fields: [
      member(
        'key',
        'string',
        '列的唯一字段名，对应 row[key]，同时决定 cell-字段名 和 header-字段名 插槽名称。',
      ),
      member('title', 'string', '列标题。'),
      member('width', 'string', '列宽，支持 160px、20% 等 CSS 长度。'),
      member('align', "'left' | 'center' | 'right'", '单元格与标题对齐方式。'),
      member('sortable', 'boolean = false', '显示排序按钮，点击后依次切换升序、降序和原始顺序。'),
      member(
        'compare',
        '(left: TableRow, right: TableRow) => number',
        '自定义升序比较函数；返回负数、0、正数表示顺序。不传时按数字或中文自然排序。',
      ),
    ],
  },
  {
    name: 'TableSort',
    fields: [
      member('key', 'string', '正在排序的列字段。'),
      member(
        'direction',
        "'ascending' | 'descending'",
        '升序或降序；取消排序时整个 sort 值为 null。',
      ),
    ],
  },
];
const tableSlots = [
  member(
    'cell-字段名',
    '{ row: TableRow, value: unknown, index: number }',
    '自定义对应字段的单元格；index 是当前显示数据中的索引。',
  ),
  member('header-字段名', '{ column: TableColumn }', '自定义对应列标题，保留排序按钮行为。'),
  member('empty', '—', '无数据且不在加载时显示的内容。'),
];

export const componentApi = {
  ...commonComponentApi,
  button: {
    props: [
      prop('block', 'boolean', 'false', '按钮宽度占满所在容器。'),
      prop('danger', 'boolean', 'false', '标记危险操作，可与不同 type 组合使用。'),
      prop(
        'disabled',
        'boolean',
        'false',
        '禁用按钮，不触发 click；链接按钮同时阻止跳转和键盘聚焦。',
      ),
      prop(
        'ghost',
        'boolean',
        'false',
        '背景透明，默认使用白色文字与边框，适合深色背景；可与 primary、danger 组合。',
      ),
      prop(
        'href',
        'string',
        'undefined',
        '跳转地址。设置后渲染为 a 链接；禁用或加载时移除跳转地址。',
      ),
      prop(
        'htmlType',
        "'button' | 'submit' | 'reset'",
        "'button'",
        '原生 button 类型，与外观 type 独立；仅在未设置 href 时生效。',
      ),
      prop(
        'loading',
        'boolean | { delay: number }',
        'false',
        '显示加载图标并阻止操作。delay 单位为毫秒，延迟结束后进入加载状态；设为 false 取消计时。',
      ),
      prop(
        'shape',
        "'default' | 'circle' | 'round'",
        "'default'",
        '按钮形状：常规、圆形、胶囊。圆形适合只显示图标。',
      ),
      prop(
        'size',
        "'small' | 'middle' | 'large'",
        "'middle'",
        '按钮尺寸，调整高度、内边距和字号。',
      ),
      prop(
        'target',
        'string',
        'undefined',
        '链接打开位置，例如 _self、_blank；仅设置 href 时生效。',
      ),
      prop(
        'type',
        "'primary' | 'ghost' | 'dashed' | 'link' | 'text' | 'default'",
        "'default'",
        '按钮外观：主要、幽灵、虚线、链接、文字和默认按钮。危险操作通过 danger 设置。',
      ),
    ],
    events: [
      member(
        'click',
        '(event: MouseEvent)',
        '可用状态下鼠标点击、Enter 或 Space 激活时触发；disabled 或 loading 时不触发。',
      ),
    ],
    slots: [
      member('default', '—', '按钮内容，通常为操作文字。'),
      member('icon', '—', '前置图标；loading=true 时由加载图标替换。'),
    ],
  },
  input: {
    props: [
      prop('modelValue', 'string', "''", '输入值，使用 v-model 绑定。中文组合输入完成后才更新。'),
      prop('label', 'string', 'undefined', '输入框上方标签，自动通过 for 与 input 关联。'),
      prop('placeholder', 'string', 'undefined', '值为空时显示的占位提示。'),
      prop('disabled', 'boolean', 'false', '禁用输入和清空，不参与原生表单提交。'),
      prop('readonly', 'boolean', 'false', '只读，允许聚焦与复制；隐藏清空按钮。'),
      prop(
        'error',
        'string',
        'undefined',
        '错误说明。显示错误边框，并通过 aria-describedby 关联提示。',
      ),
      prop(
        'type',
        'string',
        "'text'",
        '原生 input 类型，例如 text、password、email、number。绑定值始终为字符串。',
      ),
      prop('clearable', 'boolean', 'false', '值非空且可编辑时显示清空按钮；清空后焦点回到输入框。'),
    ],
    events: [
      member(
        'update:modelValue',
        '(value: string)',
        '编辑或清空后更新值；中文输入中间态不会触发。',
      ),
      member(
        'input',
        '(value: string, event: Event)',
        '有效输入时触发；event 为原生 InputEvent 或组合输入结束事件。清空按钮使用 clear 事件。',
      ),
      member('change', '(value: string)', '原生 change 或点击清空按钮时触发。'),
      member('focus', '(event: FocusEvent)', '原生输入框获得焦点。'),
      member('blur', '(event: FocusEvent)', '原生输入框失去焦点。'),
      member('clear', '()', '用户点击清空按钮后触发，同时更新绑定值并触发 change。'),
    ],
    slots: [
      member('prefix', '—', '输入框前置内容，例如搜索图标。'),
      member('suffix', '—', '输入框后置内容，例如单位。'),
    ],
    methods: [
      member(
        'focus',
        '(options?: FocusOptions) => void',
        '通过组件 ref 聚焦原生输入框，可传 preventScroll。',
      ),
      member('blur', '() => void', '使原生输入框失焦。'),
      member('select', '() => void', '选中当前输入文本。'),
    ],
    notes: [
      'id、name、autocomplete、maxlength 和 aria-label 等属性会传给内部 input 元素。传入的 aria-describedby 会与错误提示的标识合并。通过 ref 获取的实例类型为 InputInstance。',
    ],
  },
  icon: {
    props: [
      prop('name', 'string', "'plus'", '图标名称，可在上方列表中搜索并复制。未知名称显示加号。'),
      prop(
        'size',
        'number | string',
        '18',
        'SVG 宽高。数值按 px 使用，字符串可传 1em 等 CSS 长度。',
      ),
      prop(
        'label',
        'string',
        'undefined',
        '给读屏软件读取的图标名称。不传时读屏软件会跳过这个图标。',
      ),
    ],
    notes: [
      '图标默认跟随文字颜色，也可以通过 style 或 class 修改。',
      '可以从 @aurorz/ui 或 @aurorz/ui/icon 导入 iconNames 获取全部名称，IconName 提供名称类型。',
    ],
  },
  space: {
    props: [
      prop(
        'direction',
        "'horizontal' | 'vertical'",
        "'horizontal'",
        '主轴方向：水平排列或垂直排列。',
      ),
      prop(
        'gap',
        'number | string',
        '12',
        '子元素间距。数值按 px 使用；字符串可传 8px 16px 分别设置行、列间距。',
      ),
      prop(
        'align',
        'string',
        "'center'",
        '交叉轴对齐，接受 CSS align-items 值，例如 start、center、stretch。',
      ),
      prop('wrap', 'boolean', 'true', '是否允许超出容器宽度后换行。'),
    ],
    slots: [member('default', '—', '需要排列的子元素。每个直接子元素作为一个 flex 项。')],
  },
  layout: {
    props: [
      prop(
        'sidebarWidth',
        'number | string',
        '220',
        'aside 区域宽度，数值单位为 px。容器宽度不超过 520px 时侧栏自动移到内容上方；未提供 aside 插槽时不占位。',
      ),
    ],
    slots: [
      member('header', '—', '顶部区域，不提供时不渲染。可放入 LayoutHeader。'),
      member('aside', '—', '侧边区域，宽度由 sidebarWidth 控制。'),
      member('default', '—', '主内容区域，自动占据剩余宽度。'),
      member('footer', '—', '底部区域，不提供时不渲染。'),
    ],
    notes: [
      'LayoutHeader 是可独立使用的页头容器，无自定义属性，default 插槽放入标题或操作。页头只保留一层内边距，窄容器自动调整为上下布局。',
    ],
  },
  'header-menu': {
    props: [
      ...menuProps,
      prop('label', 'string', "'主导航'", 'nav 的可访问名称，用于区分页面中的多个导航。'),
    ],
    events: menuEvents,
    slots: [
      member('logo', '—', '左侧固定区域，不参与菜单横向滚动。'),
      member('user', '—', '右侧固定区域，例如用户头像或操作。'),
    ],
    types: [menuType],
    notes: [
      '菜单超出宽度时显示滚动按钮。下拉菜单随页面和所在容器滚动；对应菜单项移出可见区域后，下拉菜单关闭。靠近屏幕边缘时会调整展开方向。',
      '顶部使用左右方向键、Home、End 移动；上下键打开子菜单。子菜单使用上下键移动，右键进入层级、左键返回，Escape 关闭并恢复焦点。',
    ],
  },
  menu: {
    props: [
      ...menuProps,
      prop(
        'expandedKeys',
        'string[]',
        'undefined',
        '当前展开的菜单项。使用 v-model:expandedKeys 同步展开和收起状态。',
      ),
      prop(
        'defaultExpandedKeys',
        'string[]',
        '[]',
        '没有绑定 expandedKeys 时，设置初次打开的菜单项。',
      ),
      prop('label', 'string', "'侧边导航'", 'nav 的可访问名称。'),
    ],
    events: [
      ...menuEvents,
      member(
        'update:expandedKeys',
        '(keys: string[])',
        '用户展开或收起分组时传出完整展开 key 集合。',
      ),
    ],
    slots: [
      member(
        'item',
        '{ item: MenuItem, active: boolean, expanded: boolean }',
        '自定义条目内容，组件仍保留按钮和展开指示器。',
      ),
    ],
    types: [menuType],
    notes: [
      '未绑定 expandedKeys 时，组件会自动展开选中项的上级菜单。上下方向键、Home 和 End 移动焦点并跳过禁用项；右方向键展开或进入子项，左方向键收起或返回上级。',
    ],
  },
  modal: {
    props: [
      prop(
        'modelValue',
        'boolean',
        'false',
        '使用 v-model 控制打开或关闭。关闭请求由父级更新绑定值。',
      ),
      prop('title', 'string', "'提示'", '弹窗标题，同时作为可访问名称；title 插槽可替换其内容。'),
      prop('closeOnMask', 'boolean', 'true', '直接点击遮罩是否请求关闭；点击内容区不会触发。'),
      prop('closeOnEscape', 'boolean', 'true', '最上层弹窗是否响应 Escape 关闭。'),
      prop(
        'confirmLoading',
        'boolean',
        'false',
        '确认按钮显示加载状态并禁用，阻止重复确认；不会阻止取消。',
      ),
      prop('confirmText', 'string', "'确认'", '默认确认按钮文字，自定义 footer 后不生效。'),
      prop('cancelText', 'string', "'取消'", '默认取消按钮文字，自定义 footer 后不生效。'),
      prop('width', 'number | string', '480', '弹窗宽度，数值单位为 px；最大宽度受视口限制。'),
    ],
    events: [
      member('update:modelValue', '(value: boolean)', '用户请求关闭时传出 false。'),
      member('close', '()', '点击关闭、取消、可关闭遮罩或按 Escape 后触发。'),
      member('confirm', '()', '点击确认按钮触发。不会自动关闭，可完成校验或异步请求后由父级关闭。'),
    ],
    slots: [
      member('default', '—', '弹窗正文。'),
      member('title', '—', '替换标题内容，保留标题关联。'),
      member('footer', '{ close: () => void }', '替换整个操作区。调用 close 请求关闭。'),
    ],
    notes: [
      '打开后聚焦弹窗，Tab / Shift+Tab 在内部循环；关闭后恢复触发元素焦点。多层弹窗仅最上层可交互，所有弹窗关闭后恢复 body 原有滚动状态。内容挂载到 body。',
    ],
  },
  table: {
    props: [
      prop(
        'columns',
        'TableColumn[]',
        '[]',
        '列定义，包含字段、标题、排序、对齐和宽度。结构见 TableColumn。',
      ),
      prop(
        'data',
        'TableRow[]',
        '[]',
        '完整数据数组；排序不会修改原始数组。TableRow 为 Record<string, unknown>。',
      ),
      prop(
        'rowKey',
        'string | (row, index) => string | number',
        "'id'",
        '唯一行标识的字段名或生成函数。缺少字段时回退为索引；动态数据推荐提供稳定唯一 key。',
      ),
      prop(
        'sort',
        'TableSort | null',
        'undefined',
        '使用 v-model:sort 读取或修改排序；设为 null 恢复原始顺序。不传时由表格管理。',
      ),
      prop(
        'manualSort',
        'boolean',
        'false',
        '仅更新排序状态、发出事件，不对 data 重排；服务端排序时启用。',
      ),
      prop('loading', 'boolean', 'false', '显示加载状态并隐藏数据行。'),
      prop('emptyText', 'string', "'暂无数据'", '数据为空时的默认文字；empty 插槽优先。'),
      prop('caption', 'string', 'undefined', '显示在表格上方的原生 caption。'),
    ],
    events: [
      member('rowClick', '(row: TableRow)', '点击数据行时触发，传出原始行对象。'),
      member(
        'update:sort',
        '(sort: TableSort | null)',
        '点击排序按钮时传出新状态，用于 v-model:sort。',
      ),
      member('sortChange', '(sort: TableSort | null)', '排序操作后触发；取消排序传 null。'),
    ],
    slots: tableSlots,
    types: tableTypes,
    notes: [
      '默认数值按数值排序，其余值按中文自然排序。null 和 undefined 始终位于末尾；支持通过 compare 自定义比较。',
    ],
  },
  'query-table': {
    props: [
      prop('columns', 'TableColumn[]', '[]', '列定义，同 Table。本地搜索只匹配这些列对应的字段。'),
      prop(
        'data',
        'TableRow[]',
        '[]',
        '本地模式传完整集合；remote=true 时传服务端返回的当前页数据。',
      ),
      prop('rowKey', 'string | function', "'id'", '行唯一标识，同 Table。'),
      prop('loading', 'boolean', 'false', '显示表格加载状态，禁用查询、重置和翻页。'),
      prop('placeholder', 'string', "'搜索关键词…'", '查询输入框的占位文字。'),
      prop('pageSize', 'number', '5', '每页条数，向下取整且最小为 1；NaN 或 Infinity 回退为 5。'),
      prop(
        'page',
        'number',
        'undefined',
        '当前页码，从 1 开始。可用 v-model:page 读取或修改，不传时由表格管理。',
      ),
      prop(
        'remote',
        'boolean',
        'false',
        '由业务端执行查询、排序和分页；组件不会过滤、重排或切片当前页。',
      ),
      prop('total', 'number', '0', '远程模式的总条数，用于计算页数；本地模式忽略此值。'),
    ],
    events: [
      member('search', '(keyword: string)', '提交查询触发，已移除关键词两端空格；页码回到 1。'),
      member('reset', '()', '清空关键词和排序并回到第一页。'),
      member('update:page', '(page: number)', '翻页、查询、排序或数据收缩导致页码调整时触发。'),
      member(
        'change',
        '(query: QueryTableChange)',
        '查询、重置、排序或翻页后传出完整状态；远程模式监听此事件请求数据。',
      ),
    ],
    slots: [member('toolbar', '—', '查询、重置按钮后的额外操作。'), ...tableSlots],
    types: [
      ...tableTypes,
      {
        name: 'QueryTableChange',
        fields: [
          member('keyword', 'string', '已提交的关键词。'),
          member('page', 'number', '从 1 开始的页码。'),
          member('pageSize', 'number', '归一化后的每页条数。'),
          member('sort', 'TableSort | null', '当前排序状态。'),
        ],
      },
    ],
    notes: [
      '本地数据先筛选，再排序，最后分页。远程模式需要自行请求数据，再更新 data、total 和 loading。',
    ],
  },
  tags: {
    props: [
      prop(
        'tone',
        "'neutral' | 'success' | 'warning' | 'danger'",
        "'neutral'",
        '标签颜色，分别对应普通、成功、警告和错误状态。',
      ),
      prop('closable', 'boolean', 'false', '显示关闭按钮。关闭只发出事件，组件不会自动隐藏。'),
    ],
    events: [member('close', '()', '点击关闭按钮时触发。监听此事件后，通过 v-if 隐藏标签。')],
    slots: [member('default', '—', '标签文字或内容。')],
    notes: ['Tags 是 Tag 的兼容别名，行为与属性完全一致。'],
  },
  carousel: {
    props: [
      prop(
        'items',
        'CarouselItem[]',
        '[]',
        '轮播数据，结构见 CarouselItem。少于两张时不启动计时器。',
      ),
      prop(
        'modelValue',
        'number',
        'undefined',
        '当前图片的位置，从 0 开始。可用 v-model 修改，不传时由轮播管理。',
      ),
      prop('autoplay', 'boolean', 'false', '开启自动切换，并显示暂停 / 继续按钮。'),
      prop('interval', 'number', '4000', '自动切换间隔，单位 ms，最小 100；非有限数回退为 4000。'),
      prop('label', 'string', "'内容轮播'", '轮播区域的可访问名称。'),
      prop(
        'height',
        'number | string',
        '320',
        '内容区高度；数值按 px 使用，也支持 30vh、clamp() 等 CSS 长度。分页栏另占 58px。',
      ),
      prop('effect', "'slide' | 'fade'", "'slide'", '滑动或淡入淡出。遵循系统减少动态效果设置。'),
      prop(
        'loop',
        'boolean',
        'true',
        '是否循环。关闭后首尾按钮在边界禁用，自动播放在最后一张停止。',
      ),
      prop('showArrows', 'boolean', 'true', '显示左右切换按钮；少于两项时自动隐藏。'),
      prop('showIndicators', 'boolean', 'true', '显示可点击的分页指示点；少于两项时自动隐藏。'),
    ],
    events: [
      member('update:modelValue', '(index: number)', '切换到其他项时传出新索引，用于 v-model。'),
      member('change', '(index: number)', '切换到其他项时触发；切到当前项不会触发。'),
    ],
    slots: [
      member(
        'default',
        '{ item: CarouselItem, index: number }',
        '自定义每张幻灯片内容；未激活项保留挂载状态，但会隐藏并禁用聚焦。',
      ),
      member('empty', '—', 'items 为空时显示的内容。'),
    ],
    methods: [
      member(
        'goTo',
        '(index: number) => void',
        '切换到指定索引，loop=true 时支持负数和越界值循环归一化；否则限制在首尾。忽略非有限数。',
      ),
      member('next', '() => void', '切换到下一张；loop=true 时末尾回到第一张。'),
      member('previous', '() => void', '切换到上一张；loop=true 时第一张回到末尾。'),
      member('pause', '() => void', '暂停自动播放，等同于点击暂停按钮。'),
      member(
        'play',
        '() => void',
        '解除手动暂停；悬停、焦点、后台或减少动态效果等暂停原因仍然生效。',
      ),
    ],
    types: [
      {
        name: 'CarouselItem',
        fields: [
          member('key', 'string', '唯一标识。'),
          member('title', 'string', '标题，同时用于图片替代文本。'),
          member('description', 'string', '可选描述文字。'),
          member('image', 'string', '可选图片地址。'),
        ],
      },
    ],
    notes: [
      '悬停、焦点进入、页面隐藏、用户暂停和减少动态效果偏好分别控制暂停；全部解除后重新计时。左右方向键切换，Home / End 跳到首尾；自定义输入框仍使用其原生按键。触屏横向滑动超过 40px 可切换，纵向滚动不切换。',
    ],
  },
  scrollbar: {
    props: [
      prop(
        'height',
        'number | string',
        '280',
        '容器最大高度，数值按 px 使用；内容较少时不会强制撑高。',
      ),
      prop('label', 'string', "'可滚动内容'", '滚动区域的可访问名称。'),
    ],
    slots: [member('default', '—', '可滚动内容。')],
    notes: ['使用浏览器原生滚动与细滚动条；区域可通过 Tab 聚焦后使用键盘滚动。'],
  },
  login: {
    props: [
      prop('title', 'string', "'欢迎回来'", '表单标题。'),
      prop('description', 'string', "'登录以继续使用工作空间'", '标题下方说明文字。'),
      prop('loading', 'boolean', 'false', '提交按钮显示加载中并阻止重复提交。'),
      prop('error', 'string', 'undefined', '业务端返回的错误消息，使用 role=alert 显示。'),
    ],
    events: [
      member(
        'submit',
        '(values: LoginValues)',
        '用户名和密码均非空时触发，值为 { username: string, password: string }；用户名去除两端空格，密码保持原样。',
      ),
    ],
    slots: [
      member('verification', '—', '密码输入框后的验证区域。'),
      member('footer', '—', '提交按钮后的附加内容，例如注册链接。'),
    ],
    notes: [
      '组件检查账号和密码是否为空，然后通过 submit 传出填写内容。登录请求需要自行发送，并通过 loading 和 error 显示等待和错误。',
    ],
  },
  'verification-code': {
    props: [
      prop('showLines', 'boolean', 'true', '是否显示干扰线，修改后立即生效，不刷新数字。'),
      prop('showDots', 'boolean', 'true', '是否显示干扰点，修改后立即生效，不刷新数字。'),
      prop(
        'length',
        'number',
        '4',
        '生成的数字长度，限制在 1–8；点击或调用 refresh 时读取当前值。',
      ),
    ],
    events: [member('change', '(code: string)', '挂载生成及每次刷新后触发，传出当前数字字符串。')],
    methods: [
      member('refresh', '() => void', '重新生成数字、干扰点和干扰线，同时触发 change。'),
      member(
        'validate',
        '(value: string) => boolean',
        '去除输入两端空格后与当前数字比较；尚未生成时返回 false。',
      ),
    ],
    notes: ['此验证码仅供页面演示，不能用于真实登录验证。正式项目需要由服务器生成并校验验证码。'],
  },
  badge: {
    props: [
      prop('value', 'string | number', "''", '徽标数字或文字；负数和非有限数值不显示。'),
      prop('max', 'number', '99', '数字的显示上限，超过时显示 max+；字符串不截断。'),
      prop('dot', 'boolean', 'false', '显示小圆点，忽略 value 和 content 插槽的展示内容。'),
      prop('showZero', 'boolean', 'false', 'value 为数字 0 时是否显示。'),
      prop('hidden', 'boolean', 'false', '隐藏徽标，保留默认插槽中的内容。'),
      prop(
        'type',
        "'primary' | 'success' | 'warning' | 'danger' | 'info'",
        "'danger'",
        '徽标颜色。',
      ),
      prop('color', 'string', "''", '自定义背景色，优先于 type。'),
      prop('offset', '[number, number]', '[0, 0]', '附着角标的像素偏移；正值向右、向下。'),
      prop('label', 'string', "''", '徽标的可访问名称；默认读取完整数值，小圆点默认为“有新消息”。'),
    ],
    slots: [
      member('default', '—', '需要附着角标的按钮、图标或头像；不传时徽标独立展示。'),
      member('content', '—', '自定义徽标内容；即使 value 为空或为 0 也显示，hidden 仍然生效。'),
    ],
    notes: ['超过上限时 title 和可访问名称保留完整数值。字符串（包括字符串“0”）按文字展示。'],
  },
  'batch-input': {
    props: [
      prop(
        'modelValue',
        'string[]',
        '[]',
        '已添加的内容，使用 v-model 绑定。格式错误的内容也会保留，提交前可调用 validate 检查。',
      ),
      prop(
        'type',
        "'text' | 'email' | 'phone'",
        "'text'",
        'text 只拆分和去重；email 检查邮箱基本格式并转为小写；phone 检查 11 位中国大陆手机号。不验证邮箱或号码是否真实存在。',
      ),
      prop('label', 'string', "'批量输入'", '输入区标题，同时作为输入框名称。'),
      prop(
        'placeholder',
        'string',
        "'粘贴多项内容，或输入后按 Enter 添加'",
        '输入区为空时的提示。',
      ),
      prop(
        'max',
        'number',
        '100',
        '最多添加的条目数，包含格式错误的条目。取非负整数；无效数字按 100 处理。超限内容保留在输入区，不会截断。',
      ),
      prop('disabled', 'boolean', 'false', '禁用输入、编辑和删除。'),
      prop('readonly', 'boolean', 'false', '只读，保留内容展示和复制，不能添加、编辑或删除。'),
      prop(
        'validator',
        '(value: string) => true | string',
        'undefined',
        '同步校验函数，返回 true 表示通过，返回字符串作为错误说明。设置后替代内置格式校验。',
      ),
    ],
    events: [
      member(
        'update:modelValue',
        '(values: string[])',
        '添加、编辑、删除或清空列表后更新。未提交的输入草稿不在数组中。',
      ),
      member('change', '(values: string[])', '用户操作改变数组时触发；直接修改绑定值不会触发。'),
      member(
        'import',
        '(result: BatchInputResult)',
        '粘贴或手动添加一批内容后触发，返回处理结果；编辑和删除不会触发。',
      ),
    ],
    methods: [
      member('focus', '() => void', '聚焦输入区。'),
      member(
        'hasPending',
        '() => boolean',
        '输入区有未添加的草稿或有条目正在编辑时返回 true，可在提交前检查。',
      ),
      member(
        'add',
        '(text: string) => void',
        '追加一段文本，与输入草稿一起拆分并添加。复用粘贴时的去重、校验和数量限制；不会丢弃现有草稿。',
      ),
      member('commit', '() => void', '把输入草稿拆分后添加到列表，禁用或只读时不执行。'),
      member(
        'validate',
        '() => BatchInputIssue[]',
        '检查当前数组，返回格式错误的条目；全部通过时返回空数组。不包含输入区中尚未添加的草稿。',
      ),
    ],
    types: [
      {
        name: 'BatchInputResult',
        fields: [
          member('values', 'string[]', '本次处理后的完整列表，可能包含格式错误的内容。'),
          member('added', 'string[]', '本次新增的内容。'),
          member('duplicates', 'string[]', '本次因重复而跳过的内容。'),
          member('overflow', 'string[]', '超出数量上限的内容，仍保留在输入区。'),
        ],
      },
      {
        name: 'BatchInputIssue',
        fields: [
          member('index', 'number', '在当前数组中的位置，从 0 开始。'),
          member('value', 'string', '格式错误的内容。'),
          member('message', 'string', '错误说明。'),
        ],
      },
    ],
    notes: [
      '粘贴文本支持逗号、中文逗号、分号、中文分号、顿号、空格、制表符和换行分隔。适合简单列表，不按 CSV 引号或 Excel 列结构解析。普通文本中的空格也会作为分隔符。',
      '去除每项首尾空格后去重；邮箱转为小写后比较，其他类型区分大小写。外部传入的数组不会被自动修改或去重。',
      '输入后按 Enter 或点击添加，Shift+Enter 换行；中文输入法选词期间不会提交。点击条目编辑，Enter 保存、Escape 取消。清空列表不会清除输入草稿。',
      '修改时会校验格式，空值或重复内容不能保存。初次粘贴时保留错误项，便于集中修正；自定义 validator 仅支持同步校验。',
    ],
  },
} satisfies Record<string, ComponentApi>;
