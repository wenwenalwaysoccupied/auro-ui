<script setup lang="ts">
import { ref, useId, watch } from 'vue';
import { Icon } from '@aurorz/ui';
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
    copied.value = false;
    error.value = '复制失败，请展开源码后手动复制';
  }
};
</script>
<template>
  <section class="auro-example">
    <div v-if="title" class="auro-example__heading">{{ title }}</div>
    <div class="auro-example__preview"><slot /></div>
    <div v-if="code" class="auro-example__tools">
      <span role="status">{{ error || (copied ? '示例源码已复制' : 'Vue 示例') }}</span>
      <div>
        <button
          type="button"
          :aria-expanded="expanded"
          :aria-controls="codeId"
          @click="expanded = !expanded"
        >
          <Icon name="code" :size="14" />{{ expanded ? '收起源码' : '查看源码' }}</button
        ><button type="button" @click="copy(code)">
          <Icon name="copy" :size="14" />复制示例源码
        </button>
      </div>
    </div>
    <pre
      v-if="expanded && code"
      :id="codeId"
      class="auro-example__code"
    ><code>{{ code }}</code></pre>
  </section>
</template>
