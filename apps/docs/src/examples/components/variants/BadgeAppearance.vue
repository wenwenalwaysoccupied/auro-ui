<script setup lang="ts">
import { Badge, Button, Space } from '@aurorz/ui';
import '@aurorz/ui/style.css';
</script>

<template>
  <Space direction="vertical" align="start" :gap="28">
    <Space wrap :gap="20">
      <span>独立展示</span>
      <Badge :value="8" />
      <Badge value="NEW" type="primary" />
      <Badge value="已完成" type="success" />
      <Badge value="待处理" type="warning" />
      <Badge value="草稿" type="info" />
      <Badge :value="6" color="#7056a8" />
    </Space>
    <Space wrap :gap="32">
      <Badge :value="3" :offset="[6, 6]"><Button>向右下偏移 6px</Button></Badge>
      <Badge>
        <Button>自定义角标</Button>
        <template #content>HOT</template>
      </Badge>
    </Space>
  </Space>
</template>
