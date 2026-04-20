<template>
  <div class="filter-widget">
    <span v-if="extra.filterLabel" class="filter-label">{{ extra.filterLabel }}：</span>
    <!-- 下拉筛选 -->
    <el-select v-if="isSelect" v-model="filterValue" :multiple="extra.filterMultiple" clearable :placeholder="extra.placeholder || '请选择'" size="default" style="flex:1" @change="onFilterChange">
      <el-option v-for="opt in options" :key="opt.value" :label="opt.label" :value="opt.value" />
    </el-select>
    <!-- 输入搜索 -->
    <el-input v-else-if="isInput" v-model="filterValue" clearable :placeholder="extra.placeholder || '请输入'" size="default" style="flex:1" @change="onFilterChange" />
    <!-- 日期范围 -->
    <el-date-picker v-else-if="isDate" v-model="filterValue" type="daterange" size="default" style="flex:1" @change="onFilterChange" />
    <!-- 数值范围 -->
    <template v-else-if="isNumber">
      <el-input-number v-model="filterMin" :placeholder="'最小值'" size="default" style="flex:1" @change="onFilterChange" />
      <span style="padding:0 4px;color:#909399">~</span>
      <el-input-number v-model="filterMax" :placeholder="'最大值'" size="default" style="flex:1" @change="onFilterChange" />
    </template>
  </div>
</template>
<script setup lang="ts">
import { ref, computed } from 'vue'
import type { DashboardWidget, FilterExtra } from '@/databi-core/types'
const props = defineProps<{ widget: DashboardWidget }>()
const emit = defineEmits<{ filterChange: [payload: { field: string; value: any }] }>()
const extra = computed(() => props.widget.extra as FilterExtra)
const isSelect = computed(() => props.widget.type === 'filter')
const isInput = computed(() => props.widget.type === 'filter-input')
const isDate = computed(() => props.widget.type === 'filter-date')
const isNumber = computed(() => props.widget.type === 'filter-number')
const filterValue = ref(extra.value.filterDefaultValue ?? null)
const filterMin = ref<number | undefined>(), filterMax = ref<number | undefined>()
const options = computed(() => extra.value.filterOptions || [])
function onFilterChange() {
  const field = extra.value.filterBindField || ''
  emit('filterChange', { field, value: isNumber.value ? [filterMin.value, filterMax.value] : filterValue.value })
}
</script>
<style scoped>
.filter-widget { width: 100%; height: 100%; display: flex; align-items: center; gap: 8px; padding: 0 8px; box-sizing: border-box; }
.filter-label { font-size: 13px; color: #606266; white-space: nowrap; }
</style>
