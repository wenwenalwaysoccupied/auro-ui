<script setup lang="ts">
import { ref } from 'vue';
import { Button, Icon, Space } from '@aurorz/ui';
import '@aurorz/ui/style.css';

const icons = [
  { name: 'arrow', label: '箭头' },
  { name: 'check', label: '完成' },
  { name: 'close', label: '关闭' },
  { name: 'search', label: '搜索' },
  { name: 'plus', label: '新增' },
  { name: 'copy', label: '复制' },
  { name: 'moon', label: '月亮' },
  { name: 'sun', label: '太阳' },
  { name: 'grid', label: '网格' },
  { name: 'code', label: '代码' },
];
const sizes = [16, 20, 24, 32, 40];
const colors = [
  { label: '默认', value: '#344054' },
  { label: '品牌', value: '#c65d3b' },
  { label: '成功', value: '#21835b' },
  { label: '警告', value: '#b7791f' },
  { label: '危险', value: '#c43d3d' },
];
const copyStatus = ref('点击图标，复制完整用法');
const count = ref(0);

async function copyIcon(name: string, label: string) {
  const code =
    `<script setup lang="ts">
import { Icon } from '@aurorz/ui';
import '@aurorz/ui/style.css';
<` +
    `/script>

<template>
  <Icon name="${name}" :size="24" label="${label}" />
</template>`;
  try {
    await navigator.clipboard.writeText(code);
    copyStatus.value = `已复制 ${name} 的完整用法`;
  } catch {
    copyStatus.value = '复制失败，请展开下方源码手动复制';
  }
}
</script>

<template>
  <div class="auro-icon-demo">
    <section aria-label="全部内置图标">
      <div class="auro-icon-demo__heading">
        <h3>
          内置图标 <span>{{ icons.length }}</span>
        </h3>
        <p role="status">{{ copyStatus }}</p>
      </div>
      <div class="auro-icon-demo__grid">
        <button
          v-for="icon in icons"
          :key="icon.name"
          type="button"
          :aria-label="`复制 ${icon.name} 图标用法`"
          @click="copyIcon(icon.name, icon.label)"
        >
          <Icon :name="icon.name" :size="28" />
          <span>{{ icon.name }}</span>
        </button>
      </div>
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
      <p>图标继承文字颜色，使用 color 即可修改。</p>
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
        <Button variant="primary" @click="count++">
          <template #icon><Icon name="plus" :size="18" /></template>
          新增
        </Button>
        <Button @click="count = 0">
          <template #icon><Icon name="check" :size="18" /></template>
          完成
        </Button>
        <Button variant="ghost" aria-label="清空新增数量" @click="count = 0">
          <Icon name="close" :size="20" />
        </Button>
        <span role="status">已新增 {{ count }} 项</span>
      </Space>
      <p>只有图标的按钮设置 aria-label；配合文字的装饰图标无需重复设置 label。</p>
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

.auro-icon-demo h3 span {
  margin-left: 8px;
  color: #98a2b3;
  font-size: 14px;
  font-weight: 400;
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
  align-items: baseline;
  gap: 8px 20px;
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
  font: 14px/1.5 monospace;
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

.auro-icon-demo section:last-child p {
  margin: 18px 0 0;
}

@media (width <= 600px) {
  .auro-icon-demo__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
