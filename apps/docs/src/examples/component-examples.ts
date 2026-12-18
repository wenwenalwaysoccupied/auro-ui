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
  'file-receiver': [
    example(
      'FileReceiverDemo',
      '添加文件',
      '支持选择、拖入和聚焦后粘贴。未设置 upload 时只保留文件，不发起请求。',
    ),
    example(
      'variants/FileReceiverUpload',
      '上传与重试',
      '接入自己的上传接口。示例需要提供 POST /api/files，未配置接口时会显示失败，可重试或移除。',
    ),
    example(
      'variants/FileReceiverLimits',
      '限制类型和大小',
      '仅接收图片，最多 3 个，每个不超过 2 MB。',
    ),
    example(
      'variants/FileReceiverManual',
      '手动上传',
      '先添加文件，点击“开始上传”后再请求 POST /api/files。',
    ),
  ],
  'undo-action': [
    example(
      'UndoActionDemo',
      '移除与撤销',
      '点击后等待 5 秒，期间可以撤销。示例仅移除页面内的附件。',
    ),
    example(
      'variants/UndoActionRequest',
      '异步操作',
      '倒计时结束后请求 DELETE /api/files/example。未配置接口时显示失败；重试直接执行请求。',
    ),
    example('variants/UndoActionDisabled', '禁用', '禁用时无法开始操作。'),
  ],
  'date-range-picker': [
    example(
      'DateRangePickerDemo',
      '选择日期范围',
      '点击快捷范围或输入“近 30 天”，核对具体日期后确认。也可以直接填写起止日期。',
    ),
    example(
      'variants/DateRangePickerPresets',
      '设置快捷范围',
      '通过 presets 选择需要显示的快捷范围。',
    ),
    example(
      'variants/DateRangePickerLimits',
      '限制可选日期',
      '只允许选择 2026 年内的日期，越界范围不能确认。',
    ),
    example('variants/DateRangePickerStates', '只读和禁用', '只读时可聚焦查看，禁用时不能操作。'),
  ],
  'creatable-select': [
    example(
      'CreatableSelectDemo',
      '搜索与创建',
      '输入名称搜索，点击创建即可添加并选中。此例仅保存在当前页面。',
    ),
    example(
      'variants/CreatableSelectAsync',
      '异步创建',
      '模拟创建请求。输入“重复名称”可查看失败效果，修改后可重试。',
    ),
    example('variants/CreatableSelectMultiple', '多选', '选择和创建后继续添加，点击已选项可取消。'),
  ],
  pagination: [
    example('PaginationDemo', '基础分页', '通过 v-model 绑定页码，默认每页 10 条。'),
    example(
      'variants/PaginationJumper',
      '总数和跳页',
      '设置每页条数，输入页码后按 Enter 或点击确定。',
    ),
    example('variants/PaginationSimple', '简洁模式', '只显示当前页、总页数和前后翻页按钮。'),
  ],
  breadcrumb: [
    example('BreadcrumbDemo', '页面链接', '设置 href 返回上级页面，最后一项表示当前页。'),
    example(
      'variants/BreadcrumbSelect',
      '监听选择',
      '未设置 href 时，点击上级项触发 select，由调用方处理跳转。',
    ),
  ],
  collapse: [
    example('CollapseDemo', '多项展开', '通过 v-model 绑定展开项的 key 数组。'),
    example('variants/CollapseAccordion', '手风琴模式', '同一时间只展开一项，禁用项不能切换。'),
    example(
      'variants/CollapseContent',
      '自定义内容',
      '通过 content 插槽放入表单，收起后保留输入内容。',
    ),
  ],
  segmented: [
    example('SegmentedDemo', '基础用法', '通过 v-model 绑定选中值，options 可以直接传字符串数组。'),
    example('variants/SegmentedIcons', '带图标', '选项可以同时显示图标和文字。'),
    example('variants/SegmentedDisabled', '禁用选项', '禁用的选项不能点击，键盘切换时也会跳过。'),
    example('variants/SegmentedSizes', '尺寸', '支持 small、middle、large 三种尺寸。'),
    example('variants/SegmentedBlock', '占满容器', '设置 block 后，选项平分可用宽度。'),
  ],
  textarea: [
    example('TextareaDemo', '基础用法', '通过 v-model 绑定输入内容。'),
    example(
      'variants/TextareaAutosize',
      '自动调整高度',
      '高度随内容增加，超过 6 行后在输入框内滚动。',
    ),
    example('variants/TextareaCount', '字数统计', '显示当前长度，最多输入 200 个字符。'),
    example('variants/TextareaStates', '禁用、只读和错误提示', '只读内容仍可选中和复制。'),
  ],
  'inline-edit': [
    example('InlineEditDemo', '基础用法', '点击文字编辑，Enter 保存，Escape 取消。'),
    example(
      'variants/InlineEditValidation',
      '输入校验',
      '返回错误提示时保留输入，修改后可重新保存。',
    ),
    example(
      'variants/InlineEditAsync',
      '异步保存',
      '模拟请求，完成后更新绑定值。输入“已有报表”可查看保存失败的效果。',
    ),
    example('variants/InlineEditStates', '禁用和只读', '禁用时保留编辑按钮，只读时仅显示文字。'),
  ],
  'copy-button': [
    example('CopyButtonDemo', '复制文本', 'text 设置要复制的内容，label 设置按钮文字。'),
    example('variants/CopyButtonCode', '复制多行文本', '把多行文本传给 text，复制后保留换行。'),
  ],
  'batch-input': [
    example(
      'BatchInputDemo',
      '批量添加邮箱',
      '粘贴邮箱列表，自动合并重复项。点击红色条目可修改格式错误。',
    ),
    example(
      'variants/BatchInputRules',
      '手机号、自定义校验与数量限制',
      '可设置输入类型和校验规则，超出数量限制的内容会保留在输入区。',
    ),
  ],
  select: [
    example('variants/SelectBasic', '基础选择与清空', '选择后关闭列表，点击清空按钮可取消选择。'),
    example('variants/SelectMultiple', '搜索与多选', '输入关键词查找选项；多选时列表保持打开。'),
    example(
      'variants/SelectStates',
      '禁用、错误与空状态',
      '可以禁用整个选择器或某个选项，也可以显示错误和空列表提示。',
    ),
  ],
  dropdown: [
    example(
      'variants/DropdownBasic',
      '操作菜单',
      '点击菜单项执行操作，随后关闭菜单；删除等操作可用红色强调。',
    ),
    example(
      'variants/DropdownCustom',
      '自定义内容',
      '可以替换按钮和菜单文字，也可以用键盘选择或关闭菜单。',
    ),
    example(
      'variants/DropdownDisabled',
      '禁用与空菜单',
      '按钮禁用时不能打开菜单；没有选项时显示提示。',
    ),
  ],
  radio: [
    example('variants/RadioBasic', '基础单选组', '同组只能选择一项，禁用选项不可选。'),
    example('variants/RadioVertical', '垂直与整体禁用', '选项可以纵向排列，也可以一起禁用。'),
    example(
      'variants/RadioStandalone',
      '独立单选框',
      '使用 Radio 自定义每项内容，同组必须使用相同 name。',
    ),
  ],
  checkbox: [
    example('variants/CheckboxBasic', '基础多选组', '用 v-model 保存已选项，再次点击可取消选择。'),
    example(
      'variants/CheckboxAll',
      '全选与半选',
      '使用 indeterminate 显示半选状态，表示只选中了部分选项。',
    ),
    example(
      'variants/CheckboxLimits',
      '选择上限与独立使用',
      '最多选择两项，选中后仍可取消；单个复选框也可以独立使用。',
    ),
  ],
  switch: [
    example(
      'variants/SwitchBasic',
      '状态与文字',
      '用 v-model 保存开关状态，可设置开启和关闭时的文字。',
    ),
    example('variants/SwitchStates', '禁用与异步状态', '保存期间显示加载状态，完成后再切换开关。'),
  ],
  tree: [
    example('variants/TreeBasic', '展开与选择', '点击名称选中节点，点击展开按钮查看下级内容。'),
    example(
      'variants/TreeCheck',
      '父子关联勾选',
      '父节点与子节点联动勾选；部分子节点选中时，父节点显示半选状态。',
    ),
    example(
      'variants/TreeSearch',
      '搜索与展开设置',
      '搜索结果会保留上级目录；开启独立勾选后，各节点互不影响。',
    ),
  ],
  transfer: [
    example('variants/TransferBasic', '基础穿梭', '勾选后通过中间按钮移入或移回，禁用项不可移动。'),
    example(
      'variants/TransferSearch',
      '搜索、全选与移动事件',
      '可以搜索后全选，也可以查看刚刚移动了哪些选项。',
    ),
    example('variants/TransferDisabled', '禁用状态', '整体禁用及左右列表中的禁用项。'),
  ],
  alert: [
    example(
      'variants/AlertTypes',
      '四种提示类型',
      '根据信息、成功、警告或错误选择对应的颜色和图标。',
    ),
    example('variants/AlertClose', '可关闭提示', '点击关闭按钮隐藏提示，也可以重新打开。'),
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
    example('variants/ButtonDisabled', '禁用状态', '禁用后不能点击，也不会执行点击操作。'),
    example('variants/ButtonLoading', '加载状态', '点击保存后显示加载状态，完成前不能重复提交。'),
    example('variants/ButtonIcons', '图标按钮', '按钮可以同时显示图标和文字，也可以只显示图标。'),
    example('ButtonsDemo', '点击事件', '点击按钮后，下方显示点击次数。'),
    example(
      'variants/ButtonAppearance',
      '危险与幽灵按钮',
      'danger 标记危险操作，ghost 用于深色背景。',
    ),
    example(
      'variants/ButtonShapes',
      '形状与整行宽度',
      '通过 shape 设置按钮形状，通过 block 使按钮占满容器宽度。',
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
    example('variants/InputTypes', '密码与邮箱', '可以输入密码或邮箱，也可以让浏览器自动填充。'),
    example(
      'variants/InputMethods',
      '事件与实例方法',
      '监听焦点和清空事件，调用 focus、select 方法。',
    ),
  ],
  icon: [example('IconDemo', '图标与常见用法', '搜索图标，点击复制代码；支持调整大小和颜色。')],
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
      '手动展开与收起',
      '通过 v-model:expanded-keys 控制展开，可一键展开或收起。',
    ),
    example(
      'variants/MenuDisabled',
      '自定义内容与禁用项',
      '通过 item 插槽添加图标并保留菜单交互。',
    ),
  ],
  table: [
    example('TableDemo', '基础表格与排序', '点击列标题依次切换升序、降序和原始顺序。'),
    example('variants/TableCells', '自定义单元格', '用 cell-* 插槽展示状态标签和操作按钮。'),
    example(
      'variants/TableStates',
      '加载与空状态',
      '切换 loading，或通过 empty-text 设置空数据提示。',
    ),
    example(
      'variants/TableControlled',
      '设置排序与选择行',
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
      '切换页码时模拟请求数据，并显示加载状态。',
    ),
  ],
  tags: [
    example('variants/TagTones', '状态颜色', '默认、成功、警告和危险四种状态。'),
    example('TagsDemo', '可关闭标签', '监听 close 更新列表，支持重新添加。'),
  ],
  carousel: [
    example('CarouselDemo', '图片轮播与切换设置', '点击按钮、滑动图片或按左右方向键切换。'),
    example(
      'variants/CarouselFade',
      '淡入效果与边界',
      '设置 effect 为 fade，关闭 loop 后在首尾禁用切换。',
    ),
    example(
      'variants/CarouselCustom',
      '自定义内容与自动播放',
      '轮播中可以放入自定义内容，外部按钮也可以切换页面和控制播放。',
    ),
  ],
  scrollbar: [
    example('ScrollbarDemo', '固定最大高度', '设置最大高度，超出部分可以滚动查看。'),
    example(
      'variants/ScrollbarAdaptive',
      '跟随视口的高度',
      'height 支持 CSS 长度，容器随窗口大小调整。',
    ),
  ],
  modal: [
    example('ModalDemo', '基础弹窗与表单', '用 v-model 打开或关闭弹窗，点击确认后保存表单。'),
    example('variants/ModalAsync', '异步确认', '显示提交状态并阻止重复确认，完成后关闭弹窗。'),
    example(
      'variants/ModalCustom',
      '自定义标题与底部',
      '设置宽度，使用 title、footer 插槽替换默认内容。',
    ),
  ],
  login: [
    example(
      'LoginDemo',
      '表单校验与提交',
      '检查账号和密码是否已填写，再通过 submit 提交登录信息。',
    ),
    example(
      'variants/LoginStatus',
      '加载、错误与自定义内容',
      '模拟登录等待和失败提示，并在底部添加其他入口。',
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
      '调整未读数量或切换小红点模式。超过上限显示 max+，数量为 0 时默认隐藏。',
    ),
    example(
      'variants/BadgeAppearance',
      '独立展示、颜色与偏移',
      '可以单独显示徽标，也可以修改颜色、位置和文字。',
    ),
  ],
} as const;
