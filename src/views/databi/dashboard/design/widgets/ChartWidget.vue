<template>
  <div class="chart-widget" v-loading="loading">
    <div v-if="error" class="error-state"><Icon icon="ep:warning" /> {{ error }}</div>
    <div v-else-if="!chartOption && !tableData && !chartRows.length" class="empty-state">
      <Icon icon="ep:data-analysis" :size="32" class="mb-8px" style="color: #c0c4cc" />
      <span>请配置图表</span>
    </div>
    <template v-else>
      <!-- 下钻面包屑 -->
      <div v-if="drillPath.length > 0" class="drill-breadcrumb">
        <span class="drill-crumb drill-crumb--root" @click="drillReset">全部</span>
        <template v-for="(crumb, idx) in drillPath" :key="idx">
          <Icon icon="ep:arrow-right" :size="12" class="drill-sep" />
          <span
            class="drill-crumb"
            :class="{ 'drill-crumb--active': idx === drillPath.length - 1 }"
            @click="drillTo(idx)"
          >{{ crumb.label }}</span>
        </template>
      </div>
      <!-- 统一图表分发器（G2Plot / S2 / L7 / ECharts fallback） -->
      <ChartDispatcher
        :chart-type="resolvedChartType"
        :rows="chartRows"
        :dimensions="chartDimensionNames"
        :metrics="chartMetricNames"
        :echarts-option="chartOption"
        :style-config="resolvedStyleConfig"
        class="chart-in-widget"
        @chart-click="handleChartClick"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
import { ChartApi } from '@/api/databi/chart'
import ChartDispatcher from '@/views/databi/components/ChartDispatcher.vue'
import { ensureMapForType } from '@/views/databi/components/echartsSetup'

interface DrillCrumb {
  label: string
  dimensionField: string
  value: any
}

const props = defineProps<{ widget: any; runtimeFilters?: any }>()
const emit = defineEmits<{
  chartClick: [payload: { widgetId: number; dimensionName: string; dimensionValue: any; seriesName?: string }]
}>()

const loading = ref(false)
const error = ref('')
const chartOption = ref<any>(null)
const tableData = ref<{ columns?: any[]; rows?: any[] } | null>(null)
const chartRows = ref<any[]>([])
let refreshTimer: any = null
let debounceTimer: any = null

// Drill-down state
const drillPath = ref<DrillCrumb[]>([])

/** 维度字段名数组（从 widget 配置中提取 originName/alias） */
const chartDimensionNames = computed<string[]>(() =>
  resolvedDimensions.value.map((d: any) => d.alias || d.originName || d.fieldId || d.name).filter(Boolean)
)
const chartMetricNames = computed<string[]>(() =>
  resolvedMetrics.value.map((m: any) => m.alias || m.originName || m.fieldId || m.name).filter(Boolean)
)

/** 处理 Chart 点击（联动/下钻） */
const handleChartClick = (payload: { dimensionName: string; dimensionValue: any; seriesName?: string }) => {
  const cc = props.widget?.config?.chartConfig || {}
  const styleConfig = cc.styleConfig || props.widget?.styleConfig || {}
  // 下钻
  const drillFields = getDrillFields()
  if (drillFields.length > 0 && drillPath.value.length < drillFields.length - 1) {
    const currentField = drillFields[drillPath.value.length]
    drillPath.value.push({
      label: String(payload.dimensionValue || ''),
      dimensionField: currentField.fieldId || currentField.originName || currentField,
      value: payload.dimensionValue
    })
    loadData()
    return
  }
  // 联动
  if (styleConfig.enableLinkage) {
    emit('chartClick', {
      widgetId: props.widget.id,
      dimensionName: payload.dimensionName,
      dimensionValue: payload.dimensionValue,
      seriesName: payload.seriesName
    })
  }
  // 跳转
  if (styleConfig.enableJump && styleConfig.jumpUrl) {
    let url = styleConfig.jumpUrl
    url = url.replace(/\$\{name\}/g, String(payload.dimensionValue ?? ''))
    url = url.replace(/\$\{value\}/g, String(payload.dimensionValue ?? ''))
    url = url.replace(/\$\{seriesName\}/g, payload.seriesName || '')
    window.open(url, '_blank')
  }
}

/** 解析出图表类型（支持 inline + saved） */
const resolvedChartType = computed(() => {
  return (
    props.widget?.config?.chartConfig?.chartType ||
    props.widget?.chartType ||
    props.widget?.config?.chartType ||
    ''
  )
})
const isTableType = computed(() =>
  ['detail_table', 'pivot_table'].includes(resolvedChartType.value)
)
const resolvedDimensions = computed(
  () => props.widget?.config?.chartConfig?.dimensions || props.widget?.dimensions || []
)
const resolvedMetrics = computed(
  () => props.widget?.config?.chartConfig?.metrics || props.widget?.metrics || []
)
const resolvedStyleConfig = computed(
  () =>
    props.widget?.config?.chartConfig?.styleConfig ||
    props.widget?.styleConfig ||
    {}
)

/** Check if widget has inline chart config */
const hasInlineConfig = (w: any) => {
  const cc = w?.config?.chartConfig
  return cc && cc.datasetId && cc.chartType
}

/** Get drill fields from widget config */
const getDrillFields = (): any[] => {
  const cc = props.widget?.config?.chartConfig
  return cc?.drillFields || props.widget?.config?.drillFields || []
}

/** Build drill filters from current drill path */
const buildDrillFilters = (): any[] => {
  return drillPath.value.map((crumb) => ({
    fieldId: crumb.dimensionField,
    operator: 'eq',
    values: [crumb.value]
  }))
}

const loadData = async () => {
  const w = props.widget
  // 地图类型：先保证 GeoJSON 已注册
  if (resolvedChartType.value) {
    await ensureMapForType(
      resolvedChartType.value,
      (resolvedStyleConfig.value as any)?.provinceCode
    )
  }
  if (hasInlineConfig(w)) {
    await loadInlineData(w.config.chartConfig)
  } else if (w?.chartId) {
    await loadChartData(w.chartId)
  }
}

const loadInlineData = async (chartConfig: any) => {
  if ((!chartConfig.dimensions || chartConfig.dimensions.length === 0) &&
      (!chartConfig.metrics || chartConfig.metrics.length === 0)) {
    chartOption.value = null
    tableData.value = null
    return
  }
  loading.value = true; error.value = ''
  try {
    const drillFilters = buildDrillFilters()
    const drillFields = getDrillFields()
    const currentDrillLevel = drillPath.value.length

    // Override dimensions if drilling
    let dimensions = chartConfig.dimensions
    if (drillFields.length > 0 && currentDrillLevel < drillFields.length) {
      dimensions = [drillFields[currentDrillLevel]]
    }

    const res: any = await ChartApi.previewChartData({
      name: 'inline-preview',
      chartType: chartConfig.chartType,
      datasetId: chartConfig.datasetId,
      dimensions,
      metrics: chartConfig.metrics,
      filters: [...(chartConfig.filters || []), ...drillFilters],
      sorts: chartConfig.sorts,
      styleConfig: chartConfig.styleConfig,
      nullHandling: chartConfig.nullHandling,
      resultLimit: chartConfig.resultLimit
    })
    applyResponse(res)
  } catch (e: any) { error.value = e.message || '预览失败' }
  finally { loading.value = false }
}

const loadChartData = async (chartId: number) => {
  loading.value = true; error.value = ''
  try {
    const drillFilters = buildDrillFilters()
    const mergedFilters = { ...(props.runtimeFilters || {}), _drillFilters: drillFilters }
    const res: any = await ChartApi.getChartData(chartId, mergedFilters)
    applyResponse(res)
  } catch (e: any) { error.value = e.message || '加载失败' }
  finally { loading.value = false }
}

/** 根据是否表格类型，分派到 tableData 或 chartOption */
const applyResponse = (res: any) => {
  if (!res) {
    chartOption.value = null
    tableData.value = null
    chartRows.value = []
    return
  }
  // 统一保留原始行数据供 G2Plot/S2/L7 使用
  chartRows.value = res.rows || res.tableData?.rows || res.data || []
  if (isTableType.value) {
    tableData.value = res.tableData || (res.rows ? { rows: res.rows, columns: res.columns } : null)
    chartOption.value = null
  } else {
    // 保留 ECharts option 作为 fallback
    chartOption.value = res.option || null
    tableData.value = null
  }
}

/** Drill breadcrumb: reset to top */
const drillReset = () => {
  drillPath.value = []
  loadData()
}

/** Drill breadcrumb: go to specific level */
const drillTo = (idx: number) => {
  if (idx === drillPath.value.length - 1) return
  drillPath.value = drillPath.value.slice(0, idx + 1)
  loadData()
}

// Debounced load for inline config changes
const debouncedLoad = () => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(loadData, 600)
}

// Watch for changes
watch(
  () => {
    const w = props.widget
    if (hasInlineConfig(w)) {
      return JSON.stringify(w.config.chartConfig)
    }
    return w?.chartId
  },
  (newVal, oldVal) => {
    if (newVal === oldVal) return
    drillPath.value = [] // reset drill on config change
    if (hasInlineConfig(props.widget)) {
      debouncedLoad()
    } else {
      loadData()
    }
  }
)

watch(() => props.runtimeFilters, loadData, { deep: true })

// Set up ResizeObserver when chartRef becomes available (v-else conditional rendering)
onMounted(() => {
  loadData()
  const interval = props.widget?.config?.refreshInterval ||
    props.widget?.config?.chartConfig?.styleConfig?.refreshInterval
  if (interval && interval > 0) refreshTimer = setInterval(loadData, interval * 1000)
})

onUnmounted(() => {
  clearInterval(refreshTimer)
  clearTimeout(debounceTimer)
})
</script>

<style scoped lang="scss">
.chart-widget { width: 100%; height: 100%; display: flex; flex-direction: column; }
.chart-container { width: 100%; flex: 1; min-height: 0; }
.chart-container--drilled { height: calc(100% - 28px); }
.table-in-widget { flex: 1; min-height: 0; overflow: hidden; }
.error-state, .empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #999;
  font-size: 13px;
}
.error-state { color: var(--el-color-danger); }

.drill-breadcrumb {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  font-size: 12px;
  color: #909399;
  flex-shrink: 0;
  border-bottom: 1px solid #f0f0f0;
}

.drill-sep { color: #c0c4cc; }

.drill-crumb {
  cursor: pointer;
  color: var(--el-color-primary);
  &:hover { text-decoration: underline; }
  &--root { color: #606266; }
  &--active {
    color: #303133;
    font-weight: 600;
    cursor: default;
    &:hover { text-decoration: none; }
  }
}
</style>
