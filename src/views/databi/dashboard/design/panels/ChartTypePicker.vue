<template>
  <el-select :model-value="value" size="small" style="width:100%" @change="emit('change', $event)">
    <el-option-group v-for="cat in chartCategories" :key="cat.key" :label="cat.name">
      <el-option v-for="t in cat.types" :key="t.value" :label="t.label" :value="t.value" />
    </el-option-group>
  </el-select>
</template>
<script setup lang="ts">
import { chartCategories } from '@/views/databi/components/chartTypeData'
defineProps<{ value: string }>()
const emit = defineEmits<{ change: [v: string] }>()
</script>
