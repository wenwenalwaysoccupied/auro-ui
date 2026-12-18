<script setup lang="ts">
import { computed, ref } from 'vue';
import { Button, Icon, Input, Space, iconNames, type IconName } from '@aurorz/ui';
import '@aurorz/ui/style.css';

const labels: Record<IconName, string> = {
  arrow: '箭头',
  check: '完成',
  close: '关闭',
  search: '搜索',
  plus: '新增',
  copy: '复制',
  moon: '月亮',
  sun: '太阳',
  grid: '网格',
  code: '代码',
  'arrow-left': '向左',
  'arrow-right': '向右',
  'arrow-up': '向上',
  'arrow-down': '向下',
  'chevron-left': '左翻页',
  'chevron-right': '右翻页',
  'chevron-up': '收起',
  'chevron-down': '展开',
  home: '首页',
  menu: '菜单',
  'more-horizontal': '更多 横向',
  'more-vertical': '更多 纵向',
  'external-link': '外部链接',
  link: '链接',
  minus: '减少',
  edit: '编辑',
  trash: '删除 垃圾桶',
  save: '保存',
  refresh: '刷新',
  undo: '撤销',
  redo: '重做',
  filter: '筛选',
  sort: '排序',
  settings: '设置',
  download: '下载',
  upload: '上传',
  share: '分享',
  print: '打印',
  'zoom-in': '放大',
  'zoom-out': '缩小',
  file: '文件',
  'file-text': '文档',
  folder: '文件夹',
  'folder-open': '打开文件夹',
  image: '图片',
  attachment: '附件 回形针',
  calendar: '日历 日期',
  clock: '时钟 时间',
  list: '列表',
  table: '表格',
  'bar-chart': '柱状图',
  'pie-chart': '饼图',
  user: '用户',
  users: '用户组 团队',
  'user-plus': '添加用户',
  bell: '通知 铃铛',
  mail: '邮件',
  message: '消息 聊天',
  send: '发送',
  phone: '电话',
  lock: '锁定',
  unlock: '解锁',
  eye: '显示 查看',
  'eye-off': '隐藏',
  shield: '安全 盾牌',
  'log-in': '登录',
  'log-out': '退出登录',
  info: '信息 提示',
  warning: '警告',
  'check-circle': '成功',
  'close-circle': '错误',
  help: '帮助 问号',
  loading: '加载',
  star: '收藏 星星',
  heart: '喜欢 心形',
  bookmark: '书签',
  location: '位置 定位',
  globe: '全球 语言',
  play: '播放',
  pause: '暂停',
  stop: '停止',
  volume: '音量',
  mute: '静音',
  camera: '相机 拍照',
  video: '视频',
  fullscreen: '全屏',
};
const search = ref('');
const icons = computed(() =>
  iconNames.filter((name) =>
    (name + ' ' + labels[name]).toLowerCase().includes(search.value.trim().toLowerCase()),
  ),
);
const copied = ref<IconName>();
const copyError = ref(false);
async function copyIcon(name: IconName) {
  try {
    await navigator.clipboard.writeText(`<Icon name="${name}" />`);
    copied.value = name;
    copyError.value = false;
  } catch {
    copyError.value = true;
  }
}
const sizes = [16, 20, 24, 32, 40];
const colors = [
  { label: '默认', value: '#344054' },
  { label: '品牌', value: '#c65d3b' },
  { label: '成功', value: '#21835b' },
  { label: '警告', value: '#b7791f' },
  { label: '危险', value: '#c43d3d' },
];
</script>

<template>
  <div class="auro-icon-demo">
    <section aria-label="全部内置图标">
      <div class="auro-icon-demo__heading">
        <h3>内置图标</h3>
        <Input v-model="search" label="搜索图标" placeholder="搜索名称，如 user、用户" clearable />
      </div>
      <div class="auro-icon-demo__grid">
        <button
          v-for="name in icons"
          :key="name"
          type="button"
          :aria-label="`复制 ${name} 图标`"
          :title="labels[name]"
          @click="copyIcon(name)"
        >
          <Icon :name="name" :size="28" />
          <span>{{ name }}</span>
        </button>
      </div>
      <p v-if="!icons.length" class="auro-icon-demo__empty">未找到图标</p>
      <p class="auro-icon-demo__status" role="status">
        {{ copyError ? '复制失败' : copied ? '已复制' : '点击图标复制代码' }}
      </p>
    </section>

    <section aria-label="图标尺寸">
      <h3>尺寸</h3>
      <div class="auro-icon-demo__samples">
        <div v-for="size in sizes" :key="size" class="auro-icon-demo__sample">
          <Icon name="search" :size="size" :label="`${size} 像素搜索图标`" />
          <span>{{ size }} px</span>
        </div>
        <div class="auro-icon-demo__sample">
          <span class="auro-icon-demo__inline"><Icon name="check" size="1em" />跟随文字</span>
          <span>1em</span>
        </div>
      </div>
    </section>

    <section aria-label="图标颜色">
      <h3>颜色</h3>
      <p>图标默认和文字同色，也可以单独设置颜色。</p>
      <div class="auro-icon-demo__samples">
        <div
          v-for="color in colors"
          :key="color.label"
          class="auro-icon-demo__sample"
          :style="{ color: color.value }"
        >
          <Icon name="check" :size="28" :label="`${color.label}颜色`" />
          <span>{{ color.label }}</span>
        </div>
      </div>
    </section>

    <section aria-label="图标按钮">
      <h3>用于按钮</h3>
      <Space :gap="12" wrap>
        <Button type="primary">
          <template #icon><Icon name="plus" :size="18" /></template>
          新建项目
        </Button>
        <Button>
          <template #icon><Icon name="save" :size="18" /></template>
          保存
        </Button>
        <Button aria-label="刷新">
          <Icon name="refresh" :size="18" />
        </Button>
      </Space>
      <aside class="auro-demo-tip" aria-label="图标按钮使用说明">
        <Icon name="info" :size="18" />
        <p>
          按钮只有图标、没有文字时，用
          <code>aria-label</code> 写明用途，例如“刷新”，方便读屏软件识别。
        </p>
      </aside>
    </section>
  </div>
</template>

<style scoped>
.auro-icon-demo {
  display: grid;
  gap: 32px;
  color: #344054;
}

.auro-icon-demo section + section {
  padding-top: 28px;
  border-top: 1px solid #eaecf0;
}

.auro-icon-demo h3 {
  margin: 0 0 16px;
  font-size: 17px;
  font-weight: 600;
}

.auro-icon-demo p {
  margin: 0 0 18px;
  color: #667085;
  font-size: 14px;
  line-height: 1.8;
}

.auro-icon-demo__heading {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 16px 24px;
  margin-bottom: 20px;
}

.auro-icon-demo__heading h3 {
  margin: 0;
}

.auro-icon-demo__heading > .au-field {
  width: min(100%, 300px);
}

.auro-icon-demo .auro-icon-demo__status {
  min-height: 26px;
  margin: 12px 0 0;
}

.auro-icon-demo__empty {
  padding: 24px 0;
}

.auro-icon-demo__grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 10px;
}

.auro-icon-demo__grid button {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  min-height: 112px;
  padding: 20px 8px;
  border: 1px solid #eaecf0;
  border-radius: 8px;
  background: #fff;
  color: #475467;
  cursor: pointer;
  font:
    13px/1.5 SFMono-Regular,
    Consolas,
    monospace;
  overflow-wrap: anywhere;
}

.auro-icon-demo__grid button:hover {
  border-color: #e4b4a4;
  background: #fff8f5;
  color: #b5472b;
}

.auro-icon-demo__grid button:focus-visible {
  outline: 3px solid var(--au-color-focus);
  outline-offset: 3px;
}

.auro-icon-demo__samples {
  display: flex;
  flex-wrap: wrap;
  gap: 24px 32px;
  margin: 24px 0 0;
}

.auro-icon-demo__sample {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  gap: 14px;
  min-width: 44px;
  font-size: 14px;
}

.auro-icon-demo__inline {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 20px;
}

.auro-icon-demo .auro-demo-tip p {
  margin: 0;
}

@media (width <= 600px) {
  .auro-icon-demo__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
