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
  'file-receiver': {
    props: [
      prop('label', 'string', "'添加文件'", '接收区标题和可访问名称。'),
      prop('accept', 'string', "''", '支持的文件类型，逗号分隔，例如 .pdf,image/*。默认不限类型。'),
      prop('multiple', 'boolean', 'true', '是否接收多个文件；false 时列表最多保留一个。'),
      prop(
        'maxFiles',
        'number',
        '5',
        '列表文件总数上限，包含完成、失败和取消的文件。正整数，其他值按 5 处理。',
      ),
      prop(
        'maxSize',
        'number',
        '10485760',
        '单个文件的大小上限，单位字节，包含边界。非正数或非有限值按 10 MB 处理。',
      ),
      prop(
        'upload',
        'FileUpload',
        'undefined',
        '上传回调。不传时只接收文件；传入后按回调结果更新状态。',
      ),
      prop(
        'autoUpload',
        'boolean',
        'true',
        '添加后自动上传；false 时显示“开始上传”按钮，也可调用 start()。',
      ),
      prop(
        'concurrency',
        'number',
        '2',
        '同时执行的上传数量，正整数；无效值按 2 处理。调小后已开始的请求继续，后续按新上限执行。',
      ),
      prop(
        'disabled',
        'boolean',
        'false',
        '禁用添加和文件操作，取消正在上传的请求。重新启用后失败和取消项需手动重试。',
      ),
    ],
    events: [
      member(
        'change',
        '(items: FileReceiverItem[])',
        '文件增删或状态变化时返回完整列表快照；进度回调只更新显示，不逐次触发 change。',
      ),
      member(
        'reject',
        '(items: FileRejection[])',
        '本次接收被拒绝的文件及原因；有效文件仍会加入列表。',
      ),
      member(
        'success',
        '(item: FileReceiverItem)',
        '上传回调成功返回后触发，返回值保存在 result。',
      ),
      member(
        'error',
        '(reason: unknown, item: FileReceiverItem)',
        '上传回调抛错或拒绝时触发；取消不视为失败。',
      ),
    ],
    methods: [
      member('addFiles', '(files: File[]) => void', '使用与选择、拖入、粘贴相同的校验添加文件。'),
      member('start', '() => void', '开始上传当前等待中的文件。'),
      member('clear', '() => void', '中止本组件的上传并清空列表和错误。不会删除服务端文件。'),
    ],
    types: [
      {
        name: 'FileUpload',
        fields: [
          member(
            '签名',
            '(file: File, context: { signal: AbortSignal; onProgress: (percent: number) => void }) => unknown | Promise<unknown>',
            '由业务实现请求。取消时 signal 中止；上传进度为 0–100，成功返回前最多显示 99%。未调用 onProgress 时仅显示上传中。',
          ),
        ],
      },
      {
        name: 'FileReceiverItem',
        fields: [
          member('id', 'string', '当前组件内的唯一标识。'),
          member('file', 'File', '接收的原始文件。'),
          member(
            'status',
            "'ready' | 'uploading' | 'success' | 'error' | 'canceled'",
            '已添加或等待上传、上传中、完成、失败、已取消。',
          ),
          member('progress', 'number | undefined', '上传进度，成功时为 100。'),
          member('error', 'string | undefined', '失败提示。'),
          member('result', 'unknown', '上传回调成功返回的数据。'),
        ],
      },
      {
        name: 'FileRejection',
        fields: [
          member('file', 'File', '被拒绝的原始文件。'),
          member(
            'reason',
            "'type' | 'size' | 'limit' | 'duplicate'",
            '依次检查类型、大小、重复和数量。',
          ),
          member('message', 'string', '对应的中文原因。'),
        ],
      },
      {
        name: 'FileReceiverInstance',
        fields: [member('方法', 'addFiles / start / clear', '通过组件 ref 调用，签名见方法表。')],
      },
    ],
    notes: [
      '粘贴仅在接收区或内部按钮获得焦点时生效，不监听整个页面。只接收文件，不解析文本、链接或目录。',
      '同名、同大小、同 lastModified 的文件视为重复。单选模式不会替换已有文件，需先移除。',
      'accept 只按扩展名和浏览器提供的 MIME 类型校验；服务端仍需检查文件内容。',
      '取消、移除、替换 upload 或卸载都会中止对应请求，并忽略迟到的结果。回调需将 signal 传给请求；取消不会回滚服务端已完成的上传。',
      '修改限制只影响之后添加的文件，不自动移除已有项。未配置 upload 时显示“已添加”，不会显示上传完成。',
    ],
  },
  'undo-action': {
    props: [
      prop('action', 'UndoActionRun', '必填', '倒计时结束后执行的业务操作；可返回 Promise。'),
      prop('label', 'string', "'删除'", '触发按钮文字。'),
      prop(
        'message',
        'string',
        "'即将执行，可在倒计时结束前撤销'",
        '等待期间的说明。请描述尚未执行的操作。',
      ),
      prop(
        'duration',
        'number',
        '5000',
        '撤销等待时间，单位毫秒。范围 0–86400000，无效数值按 5000 处理；只在开始时读取。',
      ),
      prop(
        'disabled',
        'boolean',
        'false',
        '禁用操作；变为 true 时清除倒计时、中止进行中的回调并忽略迟到结果。',
      ),
    ],
    events: [
      member('start', '()', '进入撤销等待阶段时触发，此时尚未调用 action。'),
      member('undo', '()', '倒计时结束前主动撤销时触发，action 不执行。'),
      member('success', '(result: unknown)', 'action 成功返回后触发。'),
      member('error', '(reason: unknown)', 'action 失败时触发，显示失败原因和重试按钮。'),
      member(
        'state-change',
        '(state: UndoActionState)',
        '公开状态变化；外部禁用或替换 action 会回到 idle。',
      ),
    ],
    methods: [
      member('start', '() => void', '开始倒计时；等待或执行期间重复调用无效。'),
      member('undo', '() => void', '在截止前撤销；执行已经开始时无效。'),
    ],
    types: [
      {
        name: 'UndoActionRun',
        fields: [
          member(
            '签名',
            '(context: { signal: AbortSignal }) => unknown | Promise<unknown>',
            '延迟执行的回调，使用 signal 处理中止。',
          ),
        ],
      },
      {
        name: 'UndoActionState',
        fields: [
          member(
            '可选值',
            "'idle' | 'waiting' | 'running' | 'error' | 'success'",
            '待操作、可撤销等待、正在执行、失败、完成。',
          ),
        ],
      },
      {
        name: 'UndoActionInstance',
        fields: [member('方法', 'start / undo', '通过组件 ref 调用。')],
      },
    ],
    notes: [
      '采用延迟执行：等待期间不调用 action。不要在 start 事件中提前发起删除请求；可在 success 后更新业务数据。',
      '等待结束后不能撤销。失败后的“重试”直接执行 action，不再次倒计时；再次点击主按钮则重新开始倒计时。',
      '替换 action、禁用或卸载会清理定时器并中止请求；中止不能保证撤回服务端已执行的操作，业务需正确使用 signal。',
      '每个实例只管理一次操作，没有全局消息队列。组件卸载后不继续等待执行；如需跨路由保留，应挂载在持久容器中。',
    ],
  },
  'date-range-picker': {
    props: [
      prop(
        'modelValue',
        'DateRange | undefined',
        'undefined',
        '已确认的起止日期，使用 v-model 绑定。格式为 [YYYY-MM-DD, YYYY-MM-DD]。',
      ),
      prop('label', 'string', "'日期范围'", '输入区标题和可访问名称。'),
      prop('placeholder', 'string', "'选择日期范围'", '尚未选择时的提示。'),
      prop(
        'presets',
        'DateRangePreset[]',
        "['last7', 'last30', 'thisMonth', 'lastWeek']",
        '快捷范围，传空数组可隐藏。未知项忽略，相同项只展示一次。',
      ),
      prop(
        'today',
        'string',
        '打开面板时的本地日期',
        '计算相对日期的参考日，格式 YYYY-MM-DD。可传入业务时区的日期；一次打开期间保持固定。',
      ),
      prop('min', 'string', 'undefined', '允许的最早日期，格式 YYYY-MM-DD，包含当天。'),
      prop('max', 'string', 'undefined', '允许的最晚日期，格式 YYYY-MM-DD，包含当天。'),
      prop('disabled', 'boolean', 'false', '禁用选择和清空。'),
      prop('readonly', 'boolean', 'false', '只展示已选日期，可聚焦，不能打开面板或清空。'),
      prop('clearable', 'boolean', 'false', '显示清空按钮，清空后绑定值为 undefined。'),
    ],
    events: [
      member(
        'update:modelValue',
        '(value: DateRange | undefined)',
        '确认新的有效范围或主动清空时更新。',
      ),
      member(
        'change',
        '(value: DateRange | undefined)',
        '与绑定值一起更新。填写草稿、取消或外部修改不触发。',
      ),
    ],
    types: [
      {
        name: 'DateRange',
        fields: [
          member(
            '签名',
            '[string, string]',
            '开始日期与结束日期，均为四位年份的 YYYY-MM-DD 字符串。日期范围包含起止当天。',
          ),
        ],
      },
      {
        name: 'DateRangePreset',
        fields: [
          member('last7', "'last7'", '最近 7 天，包含参考日。'),
          member('last30', "'last30'", '最近 30 天，包含参考日。'),
          member('thisMonth', "'thisMonth'", '本月 1 日至参考日。'),
          member('lastWeek', "'lastWeek'", '上周一至上周日。'),
        ],
      },
    ],
    notes: [
      '文字输入支持：今天、昨天、近 N 天、最近 N 天、本周、本周至今、上周、上周一到周五、本月、本月至今、上月。N 为 1 至 3660 的整数，忽略空格；其他表达不解析。',
      '“近 7 天”包含参考日及此前 6 天。“本周”和“本月”均截至参考日，周一为一周起点。上周、上月按完整自然周期计算。',
      '选择快捷范围或输入文字只更新草稿，下方会显示具体日期和包含天数。确认后更新绑定值；Escape、取消、点击外部或焦点移出可关闭，下次打开重新读取已确认值。',
      '面板打开后聚焦范围输入框；Tab 在面板内循环，Enter 在输入框内确认有效范围，Escape 关闭并返回触发按钮。中文输入法选词期间不确认或取消。',
      '日期字段可直接输入 YYYY-MM-DD，点击日历按钮展开内置日历。月份通过 SVG 折角按钮切换；方向键移动日期，Home/End 移动到周一/周日，PageUp/PageDown 切换月份，配合 Shift 切换年份，Enter/空格选择。此版本不包含时分秒和对比周期。',
      '日期运算按日历日期进行，不把 YYYY-MM-DD 转成调用方时区的时间戳。默认参考日使用浏览器本地日期；SSR 不读取当前日期，打开面板后才计算。',
      '越界范围会提示且不能确认，不会自动截短到 min/max。快捷范围越界时禁用。min/max 配置无效时不能确认；外部绑定值不会被自动改写。',
    ],
  },
  'creatable-select': {
    props: [
      prop(
        'modelValue',
        'SelectValue',
        'undefined',
        '已选值，单选使用字符串或数字，多选使用数组。使用 v-model 绑定。',
      ),
      prop('options', 'ChoiceOption[]', '[]', '已有选项，不修改传入数组。value 必须唯一。'),
      prop(
        'create',
        'CreateOption',
        '必填',
        '接收新名称，返回新选项或 Promise。完成后自动加入当前列表并选中。',
      ),
      prop('label', 'string', "'请选择'", '控件标题，同时作为输入框和列表的可访问名称。'),
      prop('placeholder', 'string', "'搜索或创建选项'", '尚未选择时的提示。'),
      prop(
        'maxlength',
        'number',
        '50',
        '搜索输入和新建名称的长度上限，取正整数，非有限值按 50 处理。按 UTF-16 长度计算；已有长选项不截断。',
      ),
      prop('multiple', 'boolean', 'false', '多选，选中后保持列表打开；再次选择已选项可取消。'),
      prop(
        'clearable',
        'boolean',
        'false',
        '显示清空按钮。单选清空为 undefined，多选清空为空数组。',
      ),
      prop('disabled', 'boolean', 'false', '禁用选择与创建；关闭面板并中止当前创建请求。'),
      prop('error', 'string', 'undefined', '外部错误提示，创建失败时优先显示创建错误。'),
    ],
    events: [
      member('update:modelValue', '(value: SelectValue)', '选择、清空或创建完成后更新。'),
      member('change', '(value: SelectValue)', '与绑定值一起更新；创建失败不更新。'),
      member(
        'created',
        '(option: ChoiceOption)',
        '创建成功且没有与现有选项重复时触发，可在这里把新选项保存到业务列表。',
      ),
      member(
        'create-error',
        '(error: unknown)',
        '创建回调失败或返回无效选项时触发，输入内容保留以便重试。',
      ),
    ],
    types: [
      {
        name: 'CreateOption',
        fields: [
          member(
            '签名',
            '(label: string, context: { signal: AbortSignal }) => ChoiceOption | Promise<ChoiceOption>',
            'label 已去除首尾空格。可将 signal 传给 fetch，回调只负责创建并返回选项。',
          ),
        ],
      },
      {
        name: 'ChoiceOption',
        fields: [
          member('value', 'string | number', '唯一值，数字必须为有限数值。'),
          member('label', 'string', '非空显示名称。'),
          member('disabled', 'boolean', '是否禁用，创建回调应返回可选择的选项。'),
        ],
      },
    ],
    notes: [
      '下拉框与输入框同宽，长选项单行省略，悬停可查看完整名称。外部提供的已有选项不截断。',
      '搜索忽略首尾空格及大小写。名称与已有选项完全匹配时不显示创建入口，包含禁用选项。可继续选择已有项。',
      '新选项保留在组件实例内；需要跨页面保存时由 create 调用业务接口，并通过 created 同步 options。刷新、卸载后内部列表不会保留。',
      '创建中输入框只读，阻止重复创建、选择和清空。失败显示 Error.message，其他错误显示“创建失败，请重试”。',
      '创建返回的 value 或名称与当前列表重复时复用已有项，不重复触发 created。已有重复项为禁用状态时显示错误。',
      '方向键定位选项，Enter 选择定位项；没有定位项时，有新名称则创建，否则选择首个可用匹配项。中文输入法选词期间不执行选择或创建。Escape、Tab、点击外部可关闭列表。',
      '关闭列表不会取消已发出的请求，成功后仍会更新选择。外部绑定值、multiple、create 变化，禁用或卸载会中止请求并忽略旧结果；不能撤回服务器已经完成的写入。',
      '此版本支持本地选项搜索、单选、多选与名称创建。额外创建字段、最近使用、常用分组和远程搜索暂未提供。',
    ],
  },
  pagination: {
    props: [
      prop('modelValue', 'number', '1', '当前页码，从 1 开始，使用 v-model 绑定。'),
      prop('total', 'number', '0', '总条目数。取非负整数，非有限数值按 0 处理。'),
      prop('pageSize', 'number', '10', '每页条数。取正整数，非有限数值按 10 处理。'),
      prop('disabled', 'boolean', 'false', '禁用页码、前后翻页和跳页。'),
      prop('simple', 'boolean', 'false', '只展示当前页、总页数和前后翻页按钮。'),
      prop('showTotal', 'boolean', 'false', '显示总条目数。'),
      prop('showJumper', 'boolean', 'false', '显示跳页输入框和确定按钮，Enter 也可确认。'),
      prop('label', 'string', "'分页'", '分页导航的可访问名称，同页多个分页时可分别设置。'),
    ],
    events: [
      member('update:modelValue', '(page: number)', '用户切换到不同页时触发。'),
      member('change', '(result: PaginationChange)', '返回用户选择的页码和当前每页条数。'),
    ],
    types: [
      {
        name: 'PaginationChange',
        fields: [
          member('page', 'number', '选择的页码。'),
          member('pageSize', 'number', '当前每页条数。'),
        ],
      },
    ],
    notes: [
      '数据请求和列表切片由调用方处理。改变 total 或 pageSize 不触发 change。',
      '容器宽度不超过 440px 时自动显示紧凑页数，跳页区域单独换行。',
      '展示页码会限制在有效范围内；总数为 0 时显示第 1 页，前后翻页均禁用。外部传入的越界值不会自动写回，调用方可在数据变化时调整绑定值。',
      '跳页只接受非负整数文本，超出总页数时跳到末页，输入 0 时跳到首页。非法输入不触发切换。所有数字参数限制在安全整数范围内。',
    ],
  },
  breadcrumb: {
    props: [
      prop('items', 'BreadcrumbItem[]', '[]', '按层级排列的导航项，最后一项为当前页。'),
      prop('label', 'string', "'面包屑导航'", '导航的可访问名称。'),
    ],
    events: [
      member(
        'select',
        '(item: BreadcrumbItem, event: MouseEvent)',
        '点击可用的上级项时触发。设置 href 时保留原生链接行为；需要自行跳转时不要设置 href。',
      ),
    ],
    slots: [
      member(
        'item',
        '{ item: BreadcrumbItem, current: boolean }',
        '自定义文字或图标，不要在里面再嵌套链接或按钮。',
      ),
      member('separator', '—', '自定义分隔符，默认使用 SVG 图标。'),
    ],
    types: [
      {
        name: 'BreadcrumbItem',
        fields: [
          member('key', 'string', '唯一标识。'),
          member('label', 'string', '显示文字。'),
          member('href', 'string', '可选，上级页面链接。未设置时渲染按钮并触发 select。'),
          member('disabled', 'boolean', '禁用上级项，默认 false。'),
        ],
      },
    ],
    notes: [
      '当前页始终显示为文本并带 aria-current，不响应选择。禁用项显示为文本且不能点击。长文字会换行。',
    ],
  },
  collapse: {
    props: [
      prop('modelValue', '(string | number)[]', '[]', '展开项的 key 数组，使用 v-model 绑定。'),
      prop(
        'items',
        'CollapseItem[]',
        '[]',
        '面板列表，每项 key 必须唯一。字符串与数字 key 分开比较。',
      ),
      prop('accordion', 'boolean', 'false', '手风琴模式，最多展开一项；仍使用数组绑定。'),
      prop('disabled', 'boolean', 'false', '禁用所有标题按钮，保留当前展开状态。'),
    ],
    events: [
      member('update:modelValue', '(keys: CollapseKey[])', '用户展开或收起时更新。'),
      member('change', '(keys: CollapseKey[])', '返回本次操作后的展开项。'),
    ],
    slots: [
      member(
        'title',
        '{ item: CollapseItem, expanded: boolean }',
        '自定义标题内容，请勿嵌套按钮或链接。',
      ),
      member(
        'content',
        '{ item: CollapseItem, expanded: boolean }',
        '自定义面板内容，优先于 item.content。',
      ),
    ],
    types: [
      {
        name: 'CollapseItem',
        fields: [
          member('key', 'CollapseKey = string | number', '面板唯一标识。'),
          member('title', 'string', '面板标题。'),
          member('content', 'string', '可选，面板文字内容。'),
          member('disabled', 'boolean', '禁用当前项的展开和收起，默认 false。'),
        ],
      },
    ],
    notes: [
      '按 Enter 或空格切换面板。上下方向键在可用标题间移动焦点，Home、End 聚焦首个或末个标题，不自动切换展开状态。',
      '收起时使用 hidden 隐藏内容，面板始终挂载，输入状态会保留。面板内容通过 aria-labelledby 关联标题。',
      '忽略重复或已移除的 key。手风琴模式只显示数组中首个有效 key，不会自动修改外部数组。禁用面板如果已展开则保持展开。',
    ],
  },
  segmented: {
    props: [
      prop(
        'modelValue',
        'string | number',
        'undefined',
        '当前选中值，使用 v-model 绑定。未提供或未匹配任何选项时不选中。',
      ),
      prop(
        'options',
        '(string | number | SegmentedOption)[]',
        '[]',
        '选项列表。字符串、数字直接作为值和显示文字；对象可设置图标及禁用状态。值必须唯一，数字和同名字符串视为不同值。',
      ),
      prop('label', 'string', "'分段选择'", '整组控件的可访问名称，建议说明具体用途。'),
      prop(
        'name',
        'string',
        '自动生成',
        '原生 radio 的 name，可用于 FormData。同一表单中的不同分段选择器应使用不同 name。',
      ),
      prop('disabled', 'boolean', 'false', '禁用整个选择器。'),
      prop('block', 'boolean', 'false', '占满容器宽度，选项平分可用空间；内容过长时横向滚动。'),
      prop('size', "'small' | 'middle' | 'large'", "'middle'", '控件尺寸。'),
    ],
    events: [
      member('update:modelValue', '(value: string | number)', '用户选择不同的可用选项时更新。'),
      member(
        'change',
        '(value: string | number)',
        '与绑定值一起更新；重复点击当前项或外部修改值不触发。',
      ),
    ],
    slots: [
      member(
        'option',
        '{ option: SegmentedOption, selected: boolean }',
        '自定义选项内容。请保留可读文字，避免在选项内放按钮或链接。',
      ),
    ],
    types: [
      {
        name: 'SegmentedOption',
        fields: [
          member('value', 'string | number', '选项的唯一值。'),
          member('label', 'string', '显示文字，同时作为原生单选框名称。'),
          member('icon', 'string', '内置 Icon 图标名称，可选。'),
          member('disabled', 'boolean', '是否禁用此项，默认 false。'),
        ],
      },
    ],
    notes: [
      '使用原生单选框。Tab 进入当前选中的可用项，没有可用选中项时进入第一项。方向键循环切换并跳过禁用项，Home、End 选择第一项或最后一项。',
      '未设置初始值时不会自动选中。当前值被移除或禁用时仍保留绑定值，不会代替业务自动选择其他项。',
      '适合少量互斥选项，过多选项建议使用 Select。切换内容面板时，面板的展示逻辑由调用方处理。',
    ],
  },
  textarea: {
    props: [
      prop('modelValue', 'string', "''", '输入内容，使用 v-model 绑定。'),
      prop('label', 'string', 'undefined', '输入框标题；未设置时请提供 aria-label 或外部 label。'),
      prop('placeholder', 'string', 'undefined', '内容为空时显示的提示。'),
      prop('rows', 'number', '3', '默认显示行数，取正整数；无效数字按 3 处理。'),
      prop(
        'autosize',
        'boolean | TextareaAutosize',
        'false',
        '按内容调整高度。true 时以 rows 为最小行数，不设最大行数；对象可设置 minRows 和 maxRows。开启后关闭手动拖动。',
      ),
      prop(
        'maxlength',
        'number',
        'undefined',
        '原生最大输入长度，取非负整数。负数或非有限数值不限制。外部传入的长文本保留原样。',
      ),
      prop('showCount', 'boolean', 'false', '显示当前长度，设置 maxlength 后同时显示上限。'),
      prop('disabled', 'boolean', 'false', '禁用输入，不接受焦点。'),
      prop('readonly', 'boolean', 'false', '只读，允许聚焦、选中和复制。'),
      prop('error', 'string', 'undefined', '错误提示，同时标记输入框为无效。'),
    ],
    events: [
      member(
        'update:modelValue',
        '(value: string)',
        '用户输入时更新；中文输入法选词结束后更新一次。',
      ),
      member('input', '(value: string, event: Event)', '与绑定值一起更新，返回内容和原始事件。'),
      member(
        'change',
        '(value: string)',
        '原生 change 事件触发时返回内容，通常在修改后失焦时触发。',
      ),
      member('focus', '(event: FocusEvent)', '获得焦点时触发。'),
      member('blur', '(event: FocusEvent)', '失去焦点时触发。'),
    ],
    methods: [
      member('focus', '(options?: FocusOptions) => void', '聚焦输入框。'),
      member('blur', '() => void', '移除焦点。'),
      member('select', '() => void', '选中全部内容。'),
      member(
        'resize',
        '() => void',
        '开启 autosize 时重新计算高度，可在自定义字体加载完成后调用。',
      ),
    ],
    types: [
      {
        name: 'TextareaAutosize',
        fields: [
          member('minRows', 'number', '最小行数，默认使用 rows，取正整数。'),
          member('maxRows', 'number', '最大行数，默认不限制；小于 minRows 时按 minRows 处理。'),
        ],
      },
    ],
    notes: [
      'maxlength 使用浏览器原生限制，不主动截断外部传入值，也不会在中文输入法选词期间截断内容。',
      'name、required、autocomplete、aria-*、class、style 等原生属性传递到 textarea。',
      '自动高度会响应内容、行数配置和容器宽度变化；高度基于组件的 border-box 样式计算。',
    ],
  },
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
  'inline-edit': {
    props: [
      prop('modelValue', 'string', "''", '已保存的内容，使用 v-model 绑定。编辑草稿不会立即写入。'),
      prop('label', 'string', "'内容'", '字段名称，用于输入框和编辑、保存按钮的可访问名称。'),
      prop('placeholder', 'string', "'点击填写'", '内容为空时显示的文字。'),
      prop('disabled', 'boolean', 'false', '禁用编辑。切换为禁用时丢弃草稿并中止正在执行的保存。'),
      prop(
        'readonly',
        'boolean',
        'false',
        '只展示文本。切换为只读时丢弃草稿并中止正在执行的保存。',
      ),
      prop('trim', 'boolean', 'true', '保存前去除首尾空格；设为 false 保留原始内容。'),
      prop(
        'validator',
        'InlineEditValidator',
        'undefined',
        '同步检查待保存的值，返回 true 通过，返回字符串显示错误。',
      ),
      prop(
        'save',
        'InlineEditSave',
        'undefined',
        '保存函数，可返回 Promise。成功完成后才更新绑定值；抛出错误时保留草稿。未提供时直接在本地更新。',
      ),
    ],
    events: [
      member('update:modelValue', '(value: string)', '保存完成且值有变化时触发。'),
      member('change', '(value: string, previous: string)', '保存成功后返回新值和保存前的值。'),
      member('edit', '()', '开始编辑时触发。'),
      member('cancel', '()', '点击取消或按 Escape 主动取消时触发，不包含外部值或状态变化。'),
      member(
        'error',
        '(error: unknown)',
        '校验函数或保存函数抛出错误时触发；校验返回错误字符串不触发。',
      ),
    ],
    methods: [
      member('edit', '() => Promise<void>', '开始编辑，聚焦并选中输入内容。禁用或只读时不执行。'),
      member(
        'save',
        '() => Promise<void>',
        '检查并保存当前草稿。保存期间或中文输入法选词期间不重复执行。',
      ),
      member('cancel', '() => void', '丢弃草稿并恢复展示。保存期间不能取消。'),
    ],
    types: [
      {
        name: 'InlineEditValidator',
        fields: [
          member(
            '签名',
            '(value: string) => true | string',
            'value 已按 trim 规则处理。空字符串错误会显示默认提示。',
          ),
        ],
      },
      {
        name: 'InlineEditSave',
        fields: [
          member(
            '签名',
            '(value: string, context: { signal: AbortSignal }) => void | Promise<void>',
            '可以把 signal 传入 fetch。组件卸载、外部绑定值变化或切换禁用、只读时中止请求并忽略旧结果。',
          ),
        ],
      },
    ],
    notes: [
      '适用于名称、备注等单行文本。空内容是否允许由 validator 决定；不提供 validator 时允许保存空值。',
      'Enter 保存、Escape 取消。点击其他位置保留草稿，避免误保存或丢失输入。中文输入法选词期间不处理保存和取消。',
      '保存期间输入框只读，保存和取消按钮禁用。错误使用 Error.message；其他错误显示“保存失败，请重试”。',
      '外部值变化时以外部值为准并结束编辑。AbortSignal 只能通知业务请求取消，无法撤回服务器已经完成的写入。',
    ],
  },
  'copy-button': {
    props: [
      prop('text', 'string', "''", '要复制的完整文本，保留换行和空格。为空时按钮禁用。'),
      prop('label', 'string', "'复制'", '按钮文字及可访问名称；图标按钮建议写明复制的具体内容。'),
      prop('iconOnly', 'boolean', 'false', '只显示图标，仍保留 label 作为按钮名称。'),
      prop('disabled', 'boolean', 'false', '禁用复制；已经发出的剪贴板请求不能撤回。'),
      prop(
        'feedbackDuration',
        'number',
        '2000',
        '成功反馈持续时间，单位毫秒。负数按 0，无效数字按 2000 处理。失败提示保留到重试或 text、disabled 变化。',
      ),
    ],
    events: [
      member('copy', '(text: string)', '剪贴板写入成功后触发，返回本次复制的完整文本。'),
      member(
        'error',
        '(error: unknown)',
        '浏览器不支持剪贴板或拒绝写入时触发。页面显示“复制失败，请手动选择内容”。',
      ),
    ],
    notes: [
      '使用 Clipboard API，需要 HTTPS 或 localhost 安全环境，并受浏览器权限及嵌入页面的权限策略限制。失败时不会显示成功反馈。',
      '复制期间阻止重复点击。text、disabled 变化或组件卸载后忽略旧请求反馈；已经开始的系统剪贴板写入不能取消。',
      '服务端渲染时不访问剪贴板，只有用户点击后才调用浏览器 API。',
    ],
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
