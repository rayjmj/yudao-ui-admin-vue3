<template>
  <div style="padding:8px;font-size:12px;color:#909399">
    {{ widgetType }} 配置（待完善）
  </div>
</template>
<script setup lang="ts">
defineProps<{ widgetType: string; extra: any }>()
const emit = defineEmits(['update'])
</script>
