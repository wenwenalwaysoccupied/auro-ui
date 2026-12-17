export type ParameterValues = Record<string, unknown>;
export interface UtilityParameter {
  key: string;
  label: string;
  control: 'text' | 'number' | 'datetime-local' | 'select' | 'checkbox' | 'textarea';
  initial: unknown;
  hint?: string;
  options?: { label: string; value: string }[];
  step?: string;
}
export interface ParameterExample {
  fields: UtilityParameter[];
  toArguments: (values: ParameterValues) => unknown[];
}
const field = (
  key: string,
  label: string,
  control: UtilityParameter['control'],
  initial: unknown,
  hint?: string,
): UtilityParameter => ({ key, label, control, initial, hint });
const text = (key: string, label: string, initial: string, hint?: string) =>
  field(key, label, 'text', initial, hint);
const number = (key: string, label: string, initial: number) =>
  field(key, label, 'number', String(initial));
const numeric = (values: ParameterValues, key: string, label: string) => {
  if (String(values[key]).trim() === '' || !Number.isFinite(Number(values[key])))
    throw new Error(`${label}请输入有效数字`);
  return Number(values[key]);
};
const array = (values: ParameterValues, strings = false) => {
  const content = String(values.items ?? '').trim();
  if (!content) return [];
  return content.split(/[,，\n]/).map((item) => {
    const value = item.trim();
    return !strings && value !== '' && Number.isFinite(Number(value)) ? Number(value) : value;
  });
};
const date = (values: ParameterValues, key = 'date') => {
  const input = String(values[key] ?? '');
  if (!input) throw new Error('请选择日期时间');
  return values.utc ? `${input}Z` : input;
};
const dateFields = [
  field('date', '日期时间', 'datetime-local', '2026-12-16T08:00'),
  text('pattern', '输出格式', 'yyyy-MM-dd', '例如 yyyy-MM-dd HH:mm:ss'),
  field(
    'utc',
    '使用 UTC 时区',
    'checkbox',
    true,
    '开启后，输入的日期时间按 UTC 解析；关闭则按本地时区解析。',
  ),
];
const format: ParameterExample = {
  fields: dateFields,
  toArguments: (values) => [date(values), String(values.pattern), { utc: !!values.utc }],
};
const arrayExample = (initial: (string | number)[], strings = false): ParameterExample => ({
  fields: [text('items', '数组内容', initial.join(', '), '多项之间用逗号分隔，留空表示空数组。')],
  toArguments: (values) => [array(values, strings)],
});
const inputExample = (label: string, initial: string): ParameterExample => ({
  fields: [text('value', label, initial)],
  toArguments: (values) => [String(values.value)],
});
const sampleValues: Record<string, unknown> = {
  null: null,
  undefined: undefined,
  number: 42,
  textNumber: '42',
  emptyText: '',
  object: { name: 'Auro' },
  emptyObject: {},
  array: [],
  nan: NaN,
  infinity: Infinity,
};
const valueExample = (initial: string): ParameterExample => ({
  fields: [
    {
      ...field('value', '示例值', 'select', initial),
      options: [
        { value: 'null', label: 'null' },
        { value: 'undefined', label: 'undefined' },
        { value: 'number', label: '数字 42' },
        { value: 'textNumber', label: '文本 "42"' },
        { value: 'emptyText', label: '空文本' },
        { value: 'object', label: '含字段的对象' },
        { value: 'emptyObject', label: '空对象 {}' },
        { value: 'array', label: '空数组 []' },
        { value: 'nan', label: 'NaN' },
        { value: 'infinity', label: 'Infinity' },
      ],
    },
  ],
  toArguments: (values) => [sampleValues[String(values.value)]],
});
const noParameters: ParameterExample = { fields: [], toArguments: () => [] };
export const parameterExamples: Record<string, ParameterExample> = {
  formatDate: format,
  formatTime: {
    ...format,
    fields: dateFields.map((item) =>
      item.key === 'pattern' ? { ...item, initial: 'HH:mm' } : item,
    ),
  },
  relativeTime: {
    fields: [
      field('date', '目标时间', 'datetime-local', '2026-12-16T08:00'),
      field('now', '基准时间', 'datetime-local', '2026-12-16T09:00'),
      {
        ...field('locale', '显示语言', 'select', 'zh-CN'),
        options: [
          { label: '中文', value: 'zh-CN' },
          { label: 'English', value: 'en' },
        ],
      },
    ],
    toArguments: (values) => [date(values), date(values, 'now'), String(values.locale)],
  },
  isLeapYear: {
    fields: [number('year', '年份', 2024)],
    toArguments: (values) => [numeric(values, 'year', '年份')],
  },
  lastDay: {
    fields: [
      number('year', '年份', 2024),
      {
        ...field('month', '月份', 'select', '2'),
        options: Array.from({ length: 12 }, (_, i) => ({
          label: `${i + 1} 月`,
          value: String(i + 1),
        })),
      },
    ],
    toArguments: (values) => [numeric(values, 'year', '年份'), numeric(values, 'month', '月份')],
  },
  getIntradayZeroTime: {
    fields: [field('date', '日期时间', 'datetime-local', '2026-12-16T08:00')],
    toArguments: (values) => [date(values)],
  },
  thousandSeparator: inputExample('数字', '1234567.890'),
  amountCapital: inputExample('金额', '10001.05'),
  unique: arrayExample([1, 2, 1, 3]),
  uniqueArr: arrayExample(['Vue', 'Vue', 'Auro'], true),
  uniqueBy: {
    fields: [
      field(
        'items',
        '编号与姓名',
        'textarea',
        '1, 小明\n1, 小红\n2, 小李',
        '每行一条记录，编号和姓名用逗号分隔。',
      ),
      {
        ...field('key', '去重依据', 'select', 'id'),
        options: [
          { value: 'id', label: '编号' },
          { value: 'name', label: '姓名' },
        ],
      },
    ],
    toArguments: (values) => [
      String(values.items)
        .split('\n')
        .filter((line) => line.trim())
        .map((line) => {
          const [id, ...name] = line.split(/[,，]/);
          return { id: id.trim(), name: name.join(',').trim() };
        }),
      String(values.key),
    ],
  },
  deepClone: {
    fields: [text('name', '姓名', 'Auro'), text('role', '角色', '设计师')],
    toArguments: (values) => [{ user: { name: String(values.name), role: String(values.role) } }],
  },
  chunk: {
    fields: [
      text('items', '数组内容', '1, 2, 3, 4, 5', '多项之间用逗号分隔。'),
      number('size', '每组数量', 2),
    ],
    toArguments: (values) => [array(values), numeric(values, 'size', '每组数量')],
  },
  every: arrayExample([1, 2, 3]),
  isNil: valueExample('null'),
  isNumber: valueExample('number'),
  isEmptyObject: valueExample('emptyObject'),
  uuid: noParameters,
  UUID: noParameters,
  'validators.email': inputExample('邮箱', 'hello@example.com'),
  'validators.mobile': inputExample('手机号', '13800138000'),
  'validators.url': inputExample('网址', 'https://example.com'),
  blobToJSON: {
    fields: [
      field(
        'value',
        'JSON 文本',
        'textarea',
        '{"ok":true}',
        '此函数读取 JSON 文件内容，因此这里填写 JSON 文本。',
      ),
    ],
    toArguments: (values) => [String(values.value)],
  },
  checkSys: noParameters,
  compress: {
    fields: [
      field(
        'value',
        '待压缩内容',
        'textarea',
        'Hello Auro',
        '直接输入文字，或 JSON 对象、数组等，例如 {"name":"Auro"}、[1,2,3]。',
      ),
    ],
    toArguments: (values) => {
      const value = String(values.value);
      try {
        return [JSON.parse(value)];
      } catch {
        return [value];
      }
    },
  },
  uncompress: {
    fields: [
      field(
        'value',
        'Base64 或 JSON 字符串',
        'textarea',
        'H4sIAAAAAAAAA1PySM3JyVdwLC3KVwIADeHZygwAAAA=',
      ),
    ],
    toArguments: (values) => [String(values.value)],
  },
};
export const initialParameters = (example: ParameterExample): ParameterValues =>
  Object.fromEntries(example.fields.map((item) => [item.key, structuredClone(item.initial)]));

export const parameterArguments = (example: ParameterExample, values: ParameterValues) =>
  example.toArguments(values);
