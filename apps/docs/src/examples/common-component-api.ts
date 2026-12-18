import type { ApiProp, ApiMember, ApiType, ComponentApi } from './component-api';
const p = (name: string, type: string, defaultValue: string, description: string): ApiProp => ({
  name,
  type,
  default: defaultValue,
  description,
});
const m = (name: string, signature: string, description: string): ApiMember => ({
  name,
  signature,
  description,
});
const optionType: ApiType = {
  name: 'ChoiceOption',
  fields: [
    m('value', 'string | number', '唯一选项值，字符串和数字严格区分。'),
    m('label', 'string', '显示文字及搜索匹配内容。'),
    m('disabled', 'boolean = false', '禁用此选项。'),
  ],
};
const changes = (type: string) => [
  m('update:modelValue', `(value: ${type})`, '用户操作时更新绑定值，使用 v-model 接收。'),
  m('change', `(value: ${type})`, '用户操作导致值变化时触发，父级直接更新属性不触发。'),
];
export const commonComponentApi = {
  select: {
    props: [
      p(
        'modelValue',
        'ChoiceValue | ChoiceValue[] | undefined',
        'undefined',
        '当前选择；单选用字符串或数字，多选用数组。清空单选后为 undefined，多选后为空数组。',
      ),
      p('options', 'ChoiceOption[]', '[]', '可选项，value 必须唯一，不修改原数组。'),
      p('label', 'string', "'请选择'", '显示在控件上方的名称，同时作为可访问名称。'),
      p('placeholder', 'string', "'请选择'", '没有选择时的提示文字。'),
      p('multiple', 'boolean', 'false', '多选模式，选择后保持面板打开，已选项再次点击会取消。'),
      p('searchable', 'boolean', 'false', '面板内展示搜索框，按 label 忽略大小写过滤。'),
      p('clearable', 'boolean', 'false', '非空时显示清空按钮；禁用状态下不可清空。'),
      p('disabled', 'boolean', 'false', '禁用控件；变为禁用时关闭已打开的面板。'),
      p('error', 'string', 'undefined', '错误文字，显示错误边框并关联到控件。'),
      p('emptyText', 'string', "'没有匹配的选项'", '空列表或搜索无结果时的文字。'),
    ],
    events: changes('SelectValue'),
    slots: [
      m(
        'option',
        '{ option: ChoiceOption; selected: boolean }',
        '自定义选项显示内容，选择与禁用逻辑由组件保留。',
      ),
    ],
    types: [optionType],
    notes: [
      '面板挂载到 body，跟随滚动和窗口变化并避让视口边缘。方向键、Home、End 移动选项，Enter 或 Space 选择；Escape 关闭并恢复焦点，Tab 或点击外部关闭。',
      '选择数组应与 multiple 模式匹配；选项被移除时保留绑定值，并以其原值显示。',
    ],
  },
  dropdown: {
    props: [
      p('items', 'DropdownItem[]', '[]', '操作列表，key 必须唯一。'),
      p('label', 'string', "'更多操作'", '默认按钮文字与浮层菜单的可访问名称。'),
      p('disabled', 'boolean', 'false', '禁用触发按钮，禁用后自动关闭面板。'),
    ],
    events: [m('select', '(item: DropdownItem)', '选择可用操作后触发并关闭面板，传出完整条目。')],
    slots: [
      m('default', '—', '替换触发按钮内部内容，不要再嵌套按钮或链接。'),
      m('item', '{ item: DropdownItem }', '自定义菜单项内部内容，组件保留按钮与键盘行为。'),
    ],
    types: [
      {
        name: 'DropdownItem',
        fields: [
          m('key', 'string', '唯一操作标识。'),
          m('label', 'string', '操作名称。'),
          m('disabled', 'boolean = false', '不可选，键盘导航跳过。'),
          m('danger', 'boolean = false', '使用危险色强调。'),
          m('divided', 'boolean = false', '在当前项上方添加分隔线。'),
        ],
      },
    ],
    notes: [
      '点击按钮，或在按钮上按 Enter、Space、上下方向键打开菜单。方向键、Home 和 End 移动焦点，Escape 关闭菜单并返回按钮。点击外部或焦点移出时关闭菜单。',
    ],
  },
  radio: {
    props: [
      p('modelValue', 'ChoiceValue', 'undefined', '当前唯一选中值，字符串与数字严格区分。'),
      p('options', 'ChoiceOption[]', '[]', '单选项数组。'),
      p('label', 'string', "'单选组'", '整组的可访问名称。'),
      p('name', 'string', '自动生成', '原生 radio name；组内共享，未传时每个组自动独立。'),
      p('disabled', 'boolean', 'false', '禁用整组，不能被单项覆盖。'),
      p(
        'direction',
        "'horizontal' | 'vertical'",
        "'horizontal'",
        '排列方向，水平排列空间不足时换行。',
      ),
    ],
    events: changes('ChoiceValue'),
    slots: [m('option', '{ option: ChoiceOption }', '自定义每项文字区域。')],
    types: [
      optionType,
      {
        name: 'Radio（独立组件）',
        fields: [
          m('modelValue', 'ChoiceValue = undefined', 'v-model 绑定同组当前值。'),
          m('value', 'ChoiceValue（必填）', '此项的值。'),
          m('name', 'string = undefined', '原生单选组名称；独立组合时同组必须相同。'),
          m('disabled', 'boolean = false', '禁用此项。'),
          m('update:modelValue / change', '(value: ChoiceValue)', '选中后传出此项值。'),
          m('default 插槽', '—', '单选项内容。'),
        ],
      },
    ],
    notes: [
      'RadioGroup 和 Radio 均可从 @aurorz/ui 或 @aurorz/ui/radio 导入。支持 Tab 移动焦点和方向键选择，禁用项不可操作。',
    ],
  },
  checkbox: {
    props: [
      p('modelValue', 'ChoiceValue[]', '[]', '已选项值的数组。'),
      p('options', 'ChoiceOption[]', '[]', '多选项数组，每个 value 唯一。'),
      p('label', 'string', "'多选组'", '整组可访问名称。'),
      p('disabled', 'boolean', 'false', '禁用整个多选组。'),
      p(
        'max',
        'number',
        'undefined',
        '最多选择数量；达到上限后禁用未选项，已选项仍可取消。小于 0 按 0 处理。',
      ),
      p('direction', "'horizontal' | 'vertical'", "'horizontal'", '选项排列方向。'),
    ],
    events: changes('ChoiceValue[]'),
    slots: [m('option', '{ option: ChoiceOption }', '自定义选项文字区域。')],
    types: [
      optionType,
      {
        name: 'Checkbox（独立组件）',
        fields: [
          m('modelValue', 'boolean = false', '独立使用时 v-model 绑定布尔值。'),
          m(
            'indeterminate',
            'boolean = false',
            '半选状态，仅影响显示和 aria-checked，不改变绑定值。',
          ),
          m('disabled', 'boolean = false', '禁用勾选。'),
          m('name', 'string = undefined', '原生表单名称。'),
          m('update:modelValue / change', '(value: boolean)', '操作后传出新的勾选状态。'),
          m('default 插槽', '—', '复选框文字；无可见文字时传 aria-label。'),
        ],
      },
    ],
    notes: [
      'CheckboxGroup 与 Checkbox 均可从 @aurorz/ui 或 @aurorz/ui/checkbox 导入。全选框的选中和半选状态需要根据已选项设置；半选状态使用 indeterminate 属性。',
    ],
  },
  switch: {
    props: [
      p('modelValue', 'boolean', 'false', '开关状态，使用 v-model 绑定。'),
      p('disabled', 'boolean', 'false', '禁止操作。'),
      p('loading', 'boolean', 'false', '显示加载状态，等待期间不能切换。保存完成后再更新开关值。'),
      p('label', 'string', "'开关'", '可访问名称，区分同页多个开关。'),
      p('checkedText', 'string', "''", '开启时的状态文字。'),
      p('uncheckedText', 'string', "''", '关闭时的状态文字。'),
    ],
    events: changes('boolean'),
    notes: ['支持 Enter 和 Space；组件不自动执行请求，loading 时不会触发更新或 change。'],
  },
  tree: {
    props: [
      p('data', 'TreeNode[]', '[]', '树节点，整棵树内的 key 必须唯一。'),
      p('modelValue', 'ChoiceValue', 'undefined', '当前选中节点的 key，与勾选状态独立。'),
      p(
        'checkedKeys',
        'ChoiceValue[]',
        '[]',
        '勾选 key，使用 v-model:checked-keys；关联模式中返回完整勾选父节点及叶节点，半选节点不返回。',
      ),
      p(
        'expandedKeys',
        'ChoiceValue[]',
        'undefined',
        '当前展开节点的 key。用 v-model:expanded-keys 同步展开状态；不传时由组件管理。',
      ),
      p(
        'defaultExpandedKeys',
        'ChoiceValue[]',
        '[]',
        '没有绑定 expandedKeys 时，设置初次展开的节点。',
      ),
      p('checkable', 'boolean', 'false', '是否展示复选框，支持 Space 勾选。'),
      p(
        'checkStrictly',
        'boolean',
        'false',
        '是否独立勾选；为 false 时关联父子且显示半选。禁用分支不参与批量勾选。',
      ),
      p(
        'filterable',
        'boolean',
        'false',
        '显示搜索框，按节点文字搜索，不区分大小写。搜索结果保留上级节点，并自动展开所在目录。',
      ),
      p('disabled', 'boolean', 'false', '禁用整棵树的选择、勾选和展开。'),
      p('label', 'string', "'树形列表'", '树的可访问名称及搜索输入名称。'),
      p('emptyText', 'string', "'暂无节点'", '空树及无匹配结果时的提示。'),
    ],
    events: [
      m('update:modelValue', '(key: ChoiceValue)', '选择可用节点时更新绑定。'),
      m('select', '(node: TreeNode)', '点击文字或按 Enter 选中节点后触发。'),
      m('update:checkedKeys', '(keys: ChoiceValue[])', '操作复选框或按 Space 后更新勾选数组。'),
      m('check', '(keys: ChoiceValue[], node: TreeNode)', '传出勾选结果和本次操作节点。'),
      m('update:expandedKeys', '(keys: ChoiceValue[])', '展开或收起节点时触发。'),
    ],
    slots: [m('node', '{ node: TreeNode; selected: boolean }', '自定义节点文字。')],
    types: [
      {
        name: 'TreeNode',
        fields: [
          m('key', 'ChoiceValue', '全树唯一标识。'),
          m('label', 'string', '节点文字及搜索内容。'),
          m('disabled', 'boolean = false', '禁用当前节点及整个子分支。'),
          m('children', 'TreeNode[]', '子节点；无子节点时视为叶子。'),
        ],
      },
    ],
    notes: [
      '上下键、Home、End 移动可见节点，右键展开或进入子节点，左键收起或返回父节点；Enter 选择，Space 勾选。',
      '关联模式下，已勾选父节点代表其所有可用叶子。未知 key 与禁用节点原有 key 会保留；选中与勾选需要由父级接收更新。',
    ],
  },
  transfer: {
    props: [
      p(
        'modelValue',
        'ChoiceValue[]',
        '[]',
        '右侧已选项 key 数组，移动时保持原有 key 顺序并追加新项；列表按 data 顺序展示。',
      ),
      p('data', 'TransferItem[]', '[]', '所有候选项，key 必须唯一。'),
      p('titles', '[string, string]', "['待选项', '已选项']", '左右面板标题及其可访问名称。'),
      p('filterable', 'boolean', 'false', '在两侧显示独立搜索输入。'),
      p('disabled', 'boolean', 'false', '禁用搜索、复选框和移动按钮。'),
      p('emptyText', 'string', "'暂无数据'", '列表为空或无匹配结果时显示。'),
    ],
    events: [
      m('update:modelValue', '(keys: ChoiceValue[])', '移动后更新右侧 key。'),
      m(
        'change',
        "(keys: ChoiceValue[], direction: 'left' | 'right', moved: ChoiceValue[])",
        '返回新值、移动方向和本次移动项；仅勾选不会触发。',
      ),
    ],
    slots: [m('item', '{ item: TransferItem }', '自定义列表项文字。')],
    types: [
      {
        name: 'TransferItem',
        fields: [
          m('key', 'ChoiceValue', '唯一标识。'),
          m('label', 'string', '显示和搜索文字。'),
          m('disabled', 'boolean = false', '不能勾选或移动，已有右侧项也不可移回。'),
        ],
      },
    ],
    notes: [
      '全选只影响当前筛选可见的可用项；移动会处理该侧所有已勾选项（含被搜索隐藏的已勾选项）。未知 key 会保留。手机上列表改为上下排列。',
    ],
  },
  alert: {
    props: [
      p(
        'type',
        "'info' | 'success' | 'warning' | 'error'",
        "'info'",
        '提示的颜色和图标。警告和错误会让读屏软件及时读出内容。',
      ),
      p('title', 'string', "''", '提示标题，title 插槽优先。'),
      p('description', 'string', "''", '补充描述，默认插槽优先。'),
      p('showIcon', 'boolean', 'true', '是否展示与类型匹配的图标。'),
      p('closable', 'boolean', 'false', '是否展示关闭按钮。'),
    ],
    events: [m('close', '()', '点击关闭按钮时触发，由父级使用 v-if 决定移除或保留。')],
    slots: [
      m('title', '—', '自定义标题。'),
      m('default', '—', '自定义描述内容。'),
      m('action', '—', '右侧操作区，可放入按钮。'),
    ],
    notes: ['点击关闭按钮会发送 close 事件。请在事件中修改 v-if 对应的变量，隐藏这条提示。'],
  },
} satisfies Record<string, ComponentApi>;
