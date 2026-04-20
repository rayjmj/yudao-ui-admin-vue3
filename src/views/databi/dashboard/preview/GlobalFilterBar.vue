<template>
  <!-- 修复原来断链的 GlobalFilterBar -->
  <!-- 展示所有 filter 类型 widget 在画布顶部形成的全局筛选栏 -->
  <div v-if="widgets.length > 0" class="global-filter-bar">
    <component
      v-for="w in widgets"
      :key="w.id"
      :is="getFilterComponent(w.type)"
      :widget="w"
      class="filter-item"
      @filter-change="(field: string, value: any) => onFilterChange(w.id, field, value)"
    />
    <el-button size="small" @click="resetAll">重置</el-button>
  </div>
</template>

<script setup lang="ts">
import FilterWidget from '../design/widgets/FilterWidget.vue'
import type { DashboardWidget, GlobalFilterValue, FilterOperator } from '@/databi-core/types'

const FILTER_TYPES: Record<string, any> = {
  'filter': FilterWidget, 'filter-input': FilterWidget,
  'filter-date': FilterWidget, 'filter-number': FilterWidget
}

function getFilterComponent(type: string) { return FILTER_TYPES[type] || FilterWidget }

const props = defineProps<{
  widgets: DashboardWidget[]
  globalFilters?: Record<string, GlobalFilterValue>
}>()

const emit = defineEmits<{
  filterChange: [filterId: string, filter: GlobalFilterValue | null]
}>()

function onFilterChange(filterId: string, field: string, value: any) {
  if (value === null || value === undefined || value === '') {
    emit('filterChange', filterId, null)
    return
  }
  const filter: GlobalFilterValue = {
    filterId,
    field,
    operator: '=' as FilterOperator,
    value
  }
  emit('filterChange', filterId, filter)
}

function resetAll() {
  for (const w of props.widgets) {
    emit('filterChange', w.id, null)
  }
}
</script>

<style scoped>
.global-filter-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  padding: 10px 16px;
  background: #fff;
  border-bottom: 1px solid #ebeef5;
  flex-shrink: 0;
}

.filter-item {
  max-width: 280px;
  min-width: 160px;
  flex: 0 1 auto;
}
</style>
