<script setup lang="ts">
import { ref } from 'vue';
import { Badge } from '@aurorz/ui/badge';
import '@aurorz/ui/badge/style.css';

const count = ref(8);
const dot = ref(false);
const showZero = ref(false);
const hidden = ref(false);
</script>

<template>
  <main class="auro-badge-page">
    <section class="auro-preview" aria-label="动态徽标演示">
      <div class="auro-preview-heading">
        <h2>未读提醒</h2>
        <span>点击收件箱标记为已读</span>
      </div>
      <div class="auro-badge-row auro-main-preview">
        <Badge :value="count" :dot="dot" :show-zero="showZero" :hidden="hidden">
          <button class="auro-inbox" type="button" @click="count = 0">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
              aria-hidden="true"
            >
              <path d="M4 5h16v14H4zM4 6l8 6 8-6" />
            </svg>
            收件箱
          </button>
        </Badge>
        <Badge :value="120"><button type="button">消息</button></Badge>
        <Badge dot label="设置有更新"><button type="button">设置</button></Badge>
      </div>
      <div class="auro-controls">
        <div class="auro-counter">
          <button
            type="button"
            aria-label="减少数量"
            :disabled="count === 0"
            @click="count = Math.max(0, count - 1)"
          >
            −
          </button>
          <output aria-label="当前数量">{{ count }}</output>
          <button type="button" aria-label="增加数量" @click="count++">+</button>
        </div>
        <button type="button" @click="count = 120">设为 120</button>
        <button type="button" @click="count = 0">清零</button>
      </div>
      <div class="auro-options">
        <label><input v-model="dot" type="checkbox" />小红点模式</label>
        <label><input v-model="showZero" type="checkbox" />显示零值</label>
        <label><input v-model="hidden" type="checkbox" />隐藏徽标</label>
      </div>
    </section>

    <div class="auro-examples">
      <section class="auro-preview" aria-label="独立徽标">
        <p class="auro-eyebrow">01 / STANDALONE</p>
        <h2>数字，也可以是状态。</h2>
        <div class="auro-badge-row">
          <Badge :value="8" />
          <Badge value="NEW" type="primary" />
          <Badge value="已完成" type="success" />
          <Badge value="待处理" type="warning" />
          <Badge value="草稿" type="info" />
          <Badge :value="6" color="#7056a8" />
        </div>
      </section>
      <section class="auro-preview" aria-label="上限与偏移">
        <p class="auro-eyebrow">02 / DETAILS</p>
        <h2>为不同位置，留一点余地。</h2>
        <div class="auro-badge-row">
          <Badge :value="12" :max="9"><button type="button">上限 9</button></Badge>
          <Badge :value="3" :offset="[6, 6]"><button type="button">偏移 6px</button></Badge>
          <Badge><button type="button">自定义</button><template #content>HOT</template></Badge>
        </div>
      </section>
    </div>
  </main>
</template>

<style>
body {
  margin: 0;
  background: var(--au-color-background);
  color: var(--au-color-text);
  font: 14px/1.6 var(--au-font);
}

.auro-badge-page {
  max-width: 1040px;
  margin: 0 auto;
  padding: 64px 32px;
}

header {
  margin-bottom: 36px;
}

.auro-eyebrow {
  color: var(--au-color-muted);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 2px;
}

h1 {
  margin: 12px 0;
  font-size: clamp(26px, 4vw, 40px);
  font-weight: 600;
  letter-spacing: -1px;
}

.auro-intro {
  color: var(--au-color-muted);
}

h2 {
  margin: 0;
  font-size: 17px;
  font-weight: 600;
}

.auro-preview {
  padding: 28px 32px;
  border: 1px solid var(--au-color-border);
  border-radius: 16px;
  background: var(--au-color-surface);
}

.auro-preview-heading {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
}

.auro-preview-heading span {
  color: var(--au-color-muted);
  font-size: 12px;
}

.auro-badge-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 28px;
  margin-top: 30px;
  padding: 8px 0;
}

.auro-main-preview {
  min-height: 100px;
  gap: 48px;
}

button {
  padding: 9px 18px;
  border: 1px solid var(--au-color-border);
  border-radius: 8px;
  background: var(--au-color-surface);
  color: inherit;
  font: inherit;
  cursor: pointer;
}

button:where(:hover):not(:disabled) {
  border-color: var(--au-color-primary);
  color: var(--au-color-primary);
}

button:focus-visible,
input:focus-visible {
  outline: 3px solid var(--au-color-focus);
  outline-offset: 3px;
}

button:disabled {
  cursor: not-allowed;
  opacity: 0.4;
}

.auro-inbox {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 15px 24px;
}

.auro-inbox svg {
  width: 22px;
  height: 22px;
}

.auro-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  margin: 16px 0 24px;
}

.auro-counter {
  display: flex;
  align-items: center;
  gap: 12px;
}

.auro-counter output {
  min-width: 32px;
  text-align: center;
  font-variant-numeric: tabular-nums;
}

.auro-options {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  padding-top: 22px;
  border-top: 1px solid var(--au-color-border);
}

.auro-options label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.auro-options input {
  accent-color: var(--au-color-primary);
}

.auro-examples {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-top: 20px;
}

@media (width <= 700px) {
  .auro-badge-page {
    padding: 32px 18px;
  }

  .auro-preview {
    padding: 24px;
  }

  .auro-examples {
    grid-template-columns: 1fr;
  }
}
</style>
