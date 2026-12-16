<script setup lang="ts">
import { ref, useId, watch } from 'vue';
import { Button, Icon } from '@aurorz/ui';
const props = defineProps<{ title?: string; code?: string }>();
const codeId = useId();
watch(
  () => props.code,
  () => {
    expanded.value = false;
    copied.value = false;
    error.value = '';
  },
);
const expanded = ref(false);
const copied = ref(false);
const error = ref('');
const copy = async (value: string) => {
  try {
    await navigator.clipboard.writeText(value);
    copied.value = true;
    error.value = '';
  } catch {
    error.value = '复制失败，请展开源码后手动复制';
  }
};
</script>
<template>
  <section class="auro-example">
    <div v-if="title" class="auro-example__heading">{{ title }}</div>
    <div class="auro-example__preview"><slot /></div>
    <div v-if="code" class="auro-example__tools">
      <span role="status">{{ error || (copied ? '已复制' : '可交互示例') }}</span>
      <div>
        <Button
          size="small"
          variant="ghost"
          :aria-expanded="expanded"
          :aria-controls="codeId"
          @click="expanded = !expanded"
          ><Icon name="code" :size="14" />{{ expanded ? '收起源码' : '查看源码' }}</Button
        ><Button size="small" variant="ghost" @click="copy(code)"
          ><Icon name="copy" :size="14" />复制</Button
        >
      </div>
    </div>
    <pre
      v-if="expanded && code"
      :id="codeId"
      class="auro-example__code"
    ><code>{{ code }}</code></pre>
  </section>
</template>
