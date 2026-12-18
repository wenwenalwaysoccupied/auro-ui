<script setup lang="ts">
import { ref } from 'vue';
import { Collapse, Input } from '@aurorz/ui';
import '@aurorz/ui/style.css';

const expanded = ref(['note']);
const note = ref('');
const items = [{ key: 'note', title: '备注' }];
</script>

<template>
  <Collapse v-model="expanded" :items="items">
    <template #content>
      <Input v-model="note" label="备注内容" placeholder="收起后再次展开，内容仍保留" />
    </template>
  </Collapse>
</template>
