<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  BatchInput,
  Button,
  Icon,
  type BatchInputInstance,
  type BatchInputResult,
} from '@aurorz/ui';
import '@aurorz/ui/style.css';

const values = ref<string[]>([]);
const batch = ref<BatchInputInstance>();
const submitted = ref<string[]>([]);
const feedback = ref('');
const source = 'lin@example.com，chen@example.com\nlin@example.com；alex@example\twu@example.com';
const sample = ref<HTMLTextAreaElement>();
const ready = computed(() => values.value.length > 0 && batch.value?.validate().length === 0);
function report(result: BatchInputResult) {
  if (result.added.length) submitted.value = [];
  feedback.value = '';
}
function fillSample() {
  batch.value?.add(source);
  batch.value?.focus();
}
async function copySample() {
  try {
    await navigator.clipboard.writeText(source);
    feedback.value = '测试内容已复制';
  } catch {
    sample.value?.focus();
    sample.value?.select();
    feedback.value = '请手动复制已选中的内容';
  }
}
function submit() {
  if (!ready.value) return;
  if (batch.value?.hasPending()) {
    feedback.value = '请先添加输入区内容或完成当前修改';
    return;
  }
  feedback.value = '';
  submitted.value = [...values.value];
}
</script>

<template>
  <div class="auro-batch-demo" data-batch-demo>
    <div class="auro-batch-demo__source">
      <div class="auro-batch-demo__source-heading">
        <span>试试这段内容</span
        ><button type="button" @click="copySample"><Icon name="copy" :size="14" />复制</button>
      </div>
      <textarea ref="sample" :value="source" readonly aria-label="测试邮箱列表" rows="3" />
      <p>包含重复邮箱和一个格式错误，粘贴到下方后可以直接修正。</p>
    </div>
    <div class="auro-batch-demo__form">
      <div class="auro-batch-demo__heading">
        <h3>添加协作成员</h3>
        <Button size="small" type="text" @click="fillSample">填入测试内容</Button>
      </div>
      <BatchInput
        ref="batch"
        v-model="values"
        type="email"
        label="成员邮箱"
        placeholder="在这里粘贴邮箱列表"
        :max="20"
        @import="report"
        @change="submitted = []"
      />
      <div class="auro-batch-demo__actions">
        <span>点击条目修改，Enter 保存，Escape 取消。</span
        ><Button type="primary" :disabled="!ready" @click="submit">预览提交内容</Button>
      </div>
      <p v-if="feedback" class="auro-batch-demo__feedback" role="status">{{ feedback }}</p>
      <div v-if="submitted.length" class="auro-batch-demo__result" role="status">
        <strong>校验通过，以下邮箱可提交</strong>
        <p>这里只预览数据，不会发送邀请。</p>
        <code>{{ submitted.join('\n') }}</code>
      </div>
    </div>
  </div>
</template>

<style scoped>
.auro-batch-demo {
  display: grid;
  gap: 24px;
  color: #344054;
  font-family:
    -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.auro-batch-demo__source {
  padding: 16px 18px;
  border: 1px solid #e5e8ec;
  border-radius: 6px;
  background: #f8f9fb;
}

.auro-batch-demo__source-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 13px;
  font-weight: 500;
}

.auro-batch-demo__source-heading button {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-height: 30px;
  padding: 3px 8px;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: #667085;
  font: inherit;
  cursor: pointer;
}

.auro-batch-demo__source textarea {
  display: block;
  box-sizing: border-box;
  width: 100%;
  margin-top: 8px;
  padding: 0;
  border: 0;
  outline: 0;
  resize: none;
  background: transparent;
  color: #667085;
  font:
    13px/1.8 SFMono-Regular,
    Consolas,
    monospace;
}

.auro-batch-demo__source p {
  margin: 10px 0 0;
  color: #667085;
  font-size: 13px;
}

.auro-batch-demo__heading {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}

.auro-batch-demo__heading h3 {
  margin: 0;
  color: #344054;
  font-size: 18px;
  font-weight: 600;
}

.auro-batch-demo__actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 14px;
  margin-top: 16px;
  padding-top: 18px;
  border-top: 1px solid #e9ecf0;
}

.auro-batch-demo__actions > span {
  color: #667085;
  font-size: 13px;
}

.auro-batch-demo__feedback {
  margin: 14px 0 0;
  color: #596273;
  font-size: 13px;
}

.auro-batch-demo__result {
  margin-top: 20px;
  padding: 16px 18px;
  border: 1px solid #cfe0d5;
  border-radius: 6px;
  background: #f6faf7;
}

.auro-batch-demo__result strong {
  color: #367348;
  font-size: 14px;
  font-weight: 500;
}

.auro-batch-demo__result p {
  margin: 6px 0 12px;
  color: #667085;
  font-size: 13px;
}

.auro-batch-demo__result code {
  display: block;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  font:
    13px/1.8 SFMono-Regular,
    Consolas,
    monospace;
}
</style>
