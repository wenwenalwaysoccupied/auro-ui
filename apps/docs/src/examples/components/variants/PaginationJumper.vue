<script setup lang="ts">
import { ref } from 'vue';
import { Pagination } from '@aurorz/ui';
import '@aurorz/ui/style.css';

const page = ref(1);
</script>

<template>
  <Pagination v-model="page" :total="500" :page-size="20" show-total show-jumper />
</template>
