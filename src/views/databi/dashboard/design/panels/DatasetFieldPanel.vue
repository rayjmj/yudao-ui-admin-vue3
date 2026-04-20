<template>
  <div style="padding:8px">
    <div v-if="!selectedWidget" style="padding:24px;font-size:12px;color:#c0c4cc;text-align:center">请先选择图表组件</div>
    <template v-else>
      <el-select v-model="datasetId" placeholder="选择数据集" size="small" style="width:100%;margin-bottom:8px" @change="loadFields">
        <el-option v-for="ds in datasets" :key="ds.id" :label="ds.name" :value="ds.id" />
      </el-select>
      <div v-for="field in fields" :key="field.name" class="field-item" draggable="true">
        <el-icon style="font-size:12px;color:#909399"><component :is="field.type==='dimension'?'ep:discount':'ep:data-analysis'" /></el-icon>
        <span>{{ field.label || field.name }}</span>
      </div>
      <div v-if="!fields.length && datasetId" style="padding:12px;font-size:12px;color:#c0c4cc;text-align:center">暂无字段</div>
    </template>
  </div>
</template>
<script setup lang="ts">
import { ref, watch } from 'vue'
import type { DashboardWidget } from '@/databi-core/types'
const props = defineProps<{ selectedWidget: DashboardWidget | null }>()
const emit = defineEmits(['updateWidget'])
const datasetId = ref<number>()
const datasets = ref<any[]>([])
const fields = ref<any[]>([])
function loadFields() { fields.value = [] }
</script>
<style scoped>
.field-item {
  display: flex;
  padding: 4px 6px;
  font-size: 12px;
  cursor: grab;
  border-radius: 4px;
  align-items: center;
  gap: 6px
}

.field-item:hover { background:#f5f7ff }
</style>
