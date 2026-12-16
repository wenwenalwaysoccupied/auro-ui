<script setup lang="ts">
import { ref } from 'vue';
import { Alert, Button, Space } from '@aurorz/ui';
import '@aurorz/ui/style.css';
const retried = ref(false);
</script>
<template>
  <Space direction="vertical" align="stretch" :gap="16"
    ><Alert type="info" title="简洁提示" :show-icon="false" /><Alert type="warning"
      ><template #title>同步暂时中断</template
      ><span>{{ retried ? '已重新请求同步' : '检查网络后可以重新尝试。' }}</span
      ><template #action
        ><Button size="small" @click="retried = true">重新同步</Button></template
      ></Alert
    ></Space
  >
</template>
