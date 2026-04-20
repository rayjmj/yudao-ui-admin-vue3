<template>
  <div>
    <div class="section-title">维度</div>
    <div class="dim-box">
      <el-tag v-for="d in dimensions" :key="d.field" closable size="small" @close="removeDim(d.field)">{{ d.field }}</el-tag>
      <span v-if="!dimensions.length" class="empty-hint">拖入字段或输入</span>
    </div>
    <div class="section-title" style="margin-top:8px">度量</div>
    <div class="dim-box">
      <el-tag v-for="m in metrics" :key="m.field" closable type="success" size="small" @close="removeMet(m.field)">{{ m.field }}</el-tag>
      <span v-if="!metrics.length" class="empty-hint">拖入字段或输入</span>
    </div>
  </div>
</template>
<script setup lang="ts">
import type { DimensionConfig, MetricConfig } from '@/databi-core/types'
const props = defineProps<{ datasetId: number; chartType: string; dimensions: DimensionConfig[]; metrics: MetricConfig[]; filters: any[] }>()
const emit = defineEmits(['update'])
function removeDim(field: string) { emit('update', { dimensions: props.dimensions.filter(d=>d.field!==field) }) }
function removeMet(field: string) { emit('update', { metrics: props.metrics.filter(m=>m.field!==field) }) }
</script>
<style scoped>
.section-title {
  margin-bottom: 6px;
  font-size: 11px;
  font-weight: 600;
  color: #909399
}

.dim-box {
  display: flex;
  min-height: 32px;
  padding: 4px;
  border: 1px dashed #ddd;
  border-radius: 4px;
  flex-wrap: wrap;
  gap: 4px;
  align-items: center
}

.empty-hint {
  font-size: 11px;
  color: #c0c4cc
}
</style>
