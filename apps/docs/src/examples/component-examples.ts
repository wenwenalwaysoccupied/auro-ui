import type { Component } from 'vue';

export interface ComponentExample {
  title: string;
  description: string;
  file: string;
  component: Component;
  code: string;
}
const components = import.meta.glob<Component>('./components/**/*.vue', {
  eager: true,
  import: 'default',
});
const sources = import.meta.glob<string>('./components/**/*.vue', {
  eager: true,
  query: '?raw',
  import: 'default',
});
function example(file: string, title: string, description: string): ComponentExample {
  const path = `./components/${file}.vue`;
  if (!components[path] || !sources[path]) throw new Error(`Missing example: ${file}`);
  return {
    title,
    description,
    file: `apps/docs/src/examples/components/${file}.vue`,
    component: components[path],
    code: sources[path],
  };
}
export const componentExamples = {
  select: [
    example('variants/SelectBasic', '基础选择与清空', '支持保留字符串或数字值，选择后自动关闭。'),
    example('variants/SelectMultiple', '搜索与多选', '搜索过滤选项，多选时保留面板，支持清空。'),
    example(
      'variants/SelectStates',
      '禁用、错误与空状态',
      '展示整体禁用、单项禁用、错误提示和空列表。',
    ),
  ],
  dropdown: [
    example('variants/DropdownBasic', '操作菜单', '选择操作后关闭菜单，支持禁用、危险项和分隔线。'),
    example(
      'variants/DropdownCustom',
      '自定义内容',
      '自定义触发内容与菜单项；支持方向键、Home、End 和 Escape。',
    ),
    example(
      'variants/DropdownDisabled',
      '禁用与空菜单',
      '禁用触发器不会打开菜单，空列表显示提示。',
    ),
  ],
  radio: [
    example('variants/RadioBasic', '基础单选组', '同组只能选择一项，禁用选项不可选。'),
    example('variants/RadioVertical', '垂直与整体禁用', '支持垂直排列、数值选项和整组禁用。'),
    example(
      'variants/RadioStandalone',
      '独立单选框',
      '使用 Radio 自定义每项内容，同组必须使用相同 name。',
    ),
  ],
  checkbox: [
    example('variants/CheckboxBasic', '基础多选组', '使用数组双向绑定选中值。'),
    example(
      'variants/CheckboxAll',
      '全选与半选',
      '使用 Checkbox 的 indeterminate 展示部分选中状态。',
    ),
    example(
      'variants/CheckboxLimits',
      '选择上限与独立使用',
      '最多两项，保留取消操作；Checkbox 可单独绑定布尔值。',
    ),
  ],
  switch: [
    example(
      'variants/SwitchBasic',
      '状态与文字',
      '通过 v-model 控制开关，可自定义开启和关闭文字。',
    ),
    example(
      'variants/SwitchStates',
      '禁用与异步状态',
      'loading 阻止重复切换，异步完成后更新状态。',
    ),
  ],
  tree: [
    example('variants/TreeBasic', '展开与选择', '选择节点、展开分支，禁用分支不可操作。'),
    example('variants/TreeCheck', '父子关联勾选', '勾选父节点影响可用子节点，父级显示全选或半选。'),
    example(
      'variants/TreeSearch',
      '搜索、受控展开与独立勾选',
      '搜索保留匹配节点的祖先；独立勾选不关联父子。',
    ),
  ],
  transfer: [
    example('variants/TransferBasic', '基础穿梭', '勾选后通过中间按钮移入或移回，禁用项不可移动。'),
    example(
      'variants/TransferSearch',
      '搜索、全选与移动事件',
      '筛选后全选当前结果，监听移动方向和本次移动 key。',
    ),
    example('variants/TransferDisabled', '禁用状态', '整体禁用及左右列表中的禁用项。'),
  ],
  alert: [
    example(
      'variants/AlertTypes',
      '四种提示类型',
      '信息、成功、警告和错误；警告与错误使用 alert 语义。',
    ),
    example('variants/AlertClose', '可关闭提示', '监听 close 由父级控制显示，可重新显示。'),
    example(
      'variants/AlertCustom',
      '无图标与自定义操作',
      '可隐藏图标、替换标题与正文，并添加操作按钮。',
    ),
  ],
  button: [
    example(
      'variants/ButtonVariants',
      '按钮类型',
      '通过 type 选择主要、默认、虚线、链接、文字和幽灵按钮。',
    ),
    example('variants/ButtonSizes', '按钮尺寸', '支持 small、middle、large 三种尺寸。'),
    example('variants/ButtonDisabled', '禁用状态', 'disabled 会阻止用户操作，不触发 click 事件。'),
    example(
      'variants/ButtonLoading',
      '加载状态',
      'loading 显示进度指示并防止重复提交。点击保存体验完整过程。',
    ),
    example(
      'variants/ButtonIcons',
      '图标按钮',
      '通过 icon 插槽添加图标；纯图标按钮提供可访问名称。',
    ),
    example('ButtonsDemo', '点击事件', '监听 click 并更新页面状态。'),
    example(
      'variants/ButtonAppearance',
      '危险与幽灵按钮',
      'danger 标记危险操作，ghost 用于深色背景。',
    ),
    example(
      'variants/ButtonShapes',
      '形状与整行宽度',
      'shape 控制圆形或胶囊外观，block 撑满父容器。',
    ),
    example('variants/ButtonLinks', '链接按钮', 'href 和 target 控制跳转；禁用和加载时阻止跳转。'),
  ],
  input: [
    example('InputDemo', '双向绑定与清空', '使用 v-model 读取输入，通过 clearable 提供清空操作。'),
    example(
      'variants/InputStates',
      '禁用、只读与错误提示',
      '分别展示不可编辑、只读数据和校验错误。',
    ),
    example('variants/InputSlots', '前缀与后缀', '通过 prefix、suffix 插槽展示图标和文本。'),
    example('variants/InputTypes', '密码与邮箱', '使用原生输入类型和自动填充属性。'),
    example(
      'variants/InputMethods',
      '事件与实例方法',
      '监听焦点和清空事件，调用 focus、select 方法。',
    ),
  ],
  icon: [
    example(
      'IconDemo',
      '图标与常见用法',
      '全部内置图标、尺寸、颜色与图标按钮；点击图标复制独立用法。',
    ),
  ],
  space: [
    example('SpaceDemo', '水平间距', '设置 gap 统一相邻元素之间的距离。'),
    example('variants/SpaceVertical', '垂直排列', '设置 direction 和 align 控制方向与对齐。'),
    example(
      'variants/SpaceWrap',
      '自动换行与可调间距',
      '容器不足时自动换行，拖动滑块实时调整间距。',
    ),
  ],
  layout: [
    example(
      'LayoutDemo',
      '带侧栏的布局',
      '组合 header、aside、default、footer 插槽并设置侧栏宽度。',
    ),
    example('variants/LayoutSimple', '上下布局', '不提供 aside 插槽时，内容自动占满可用宽度。'),
  ],
  'header-menu': [
    example(
      'variants/HeaderMenuScroll',
      '左右滚动导航',
      '将 10 个菜单放入有限宽度中，使用左右箭头或触控滑动；品牌和用户区域保持固定。',
    ),
    example('HeaderMenuDemo', '多级下拉导航', '包含二级、三级菜单与禁用项，滚动时下拉跟随父项。'),
    example(
      'variants/HeaderMenuSimple',
      '基础导航与禁用项',
      '通过 v-model 控制当前项，disabled 项不可选择。',
    ),
    example(
      'variants/HeaderMenuSlots',
      '品牌与用户操作',
      '通过 logo、user 插槽放置品牌和用户按钮。',
    ),
  ],
  menu: [
    example('MenuDemo', '嵌套导航', '当前选中项与嵌套菜单展示。'),
    example(
      'variants/MenuControlled',
      '受控展开',
      '通过 v-model:expanded-keys 控制展开，可一键展开或收起。',
    ),
    example(
      'variants/MenuDisabled',
      '自定义内容与禁用项',
      '通过 item 插槽添加图标并保留菜单交互。',
    ),
  ],
  table: [
    example('TableDemo', '基础表格与排序', '通过 columns 定义列，sortable 列支持三态排序。'),
    example('variants/TableCells', '自定义单元格', '用 cell-* 插槽展示状态标签和操作按钮。'),
    example(
      'variants/TableStates',
      '加载与空状态',
      '切换 loading，或通过 empty-text 设置空数据提示。',
    ),
    example(
      'variants/TableControlled',
      '受控排序与行点击',
      '通过 v-model:sort 管理排序，并监听 row-click。',
    ),
  ],
  'query-table': [
    example('QueryTableDemo', '查询与自定义单元格', '本地关键词查询、排序、分页和状态展示。'),
    example(
      'variants/QueryTablePaging',
      '分页与页码绑定',
      '设置 page-size，通过 v-model:page 同步页码。',
    ),
    example(
      'variants/QueryTableRemote',
      '远程分页模式',
      '完整的本地模拟请求，演示 change 参数、loading、total 与分页。',
    ),
  ],
  tags: [
    example('variants/TagTones', '语义颜色', '默认、成功、警告和危险四种状态。'),
    example('TagsDemo', '可关闭标签', '监听 close 更新列表，支持重新添加。'),
  ],
  carousel: [
    example(
      'CarouselDemo',
      '图片轮播与切换设置',
      '完整图片示例，支持手动切换、触屏滑动和键盘操作。',
    ),
    example(
      'variants/CarouselFade',
      '淡入效果与边界',
      '设置 effect 为 fade，关闭 loop 后在首尾禁用切换。',
    ),
    example(
      'variants/CarouselCustom',
      '自定义内容与自动播放',
      '通过默认插槽渲染内容，并使用外部按钮控制当前页和自动播放。',
    ),
  ],
  scrollbar: [
    example('ScrollbarDemo', '固定最大高度', '设置像素高度，超出内容使用原生滚动。'),
    example(
      'variants/ScrollbarAdaptive',
      '跟随视口的高度',
      'height 支持 CSS 长度，容器随窗口大小调整。',
    ),
  ],
  modal: [
    example('ModalDemo', '基础弹窗与表单', '通过 v-model 管理显示，确认后由调用方关闭。'),
    example('variants/ModalAsync', '异步确认', '显示提交状态并阻止重复确认，完成后关闭弹窗。'),
    example(
      'variants/ModalCustom',
      '自定义标题与底部',
      '设置宽度，使用 title、footer 插槽替换默认内容。',
    ),
  ],
  login: [
    example('LoginDemo', '表单校验与提交', '收集账号密码并执行必填校验，submit 交给调用方处理。'),
    example(
      'variants/LoginStatus',
      '加载、错误与自定义内容',
      '本地模拟提交，展示 loading、error 和 footer 插槽。',
    ),
  ],
  'verification-code': [
    example(
      'VerificationCodeDemo',
      '刷新验证码',
      '干扰线和干扰点可独立开关，点击验证码刷新数字与图案。',
    ),
    example(
      'variants/VerificationValidate',
      '长度与实例校验',
      '设置 6 位数字，通过 ref 调用 refresh、validate。',
    ),
  ],
  badge: [
    example(
      'BadgeDemo',
      '计数、小红点与显示控制',
      '调整未读数量，切换小红点或隐藏徽标；超过 max 显示上限加号，默认隐藏零值。',
    ),
    example(
      'variants/BadgeAppearance',
      '独立展示、颜色与偏移',
      '支持状态颜色、自定义背景色、角标位置偏移和 content 插槽。',
    ),
  ],
} as const;
