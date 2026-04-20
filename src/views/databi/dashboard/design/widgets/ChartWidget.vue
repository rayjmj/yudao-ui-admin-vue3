<template>
  <div class="chart-widget" :style="containerStyle">
    <!-- 标题 -->
    <div v-if="showTitle" class="widget-title" :style="titleStyle">
      {{ widget.title || '图表' }}
    </div>

    <!-- 钻取面包屑 -->
    <div v-if="drillPath.length > 0" class="drill-breadcrumb">
      <span class="drill-back" @click="drillUp">← 返回</span>
      <span v-for="(d, i) in drillPath" :key="i" class="drill-node">
        <span v-if="i > 0"> / </span>{{ d.value }}
      </span>
    </div>

    <!-- 图表区域 -->
    <div class="chart-area">
      <ChartDispatcher
        v-if="hasData || loading"
        :chart-type="effectiveChartType"
        :rows="chartRows"
        :dimensions="chartDimensions"
        :metrics="chartMetrics"
        :style-config="mergedStyleConfig"
        :loading="loading"
        :dark="dark"
        style="width:100%;height:100%"
        @chart-click="onChartClick"
      />
      <div v-else-if="!loading" class="no-dataset">
        <el-icon :size="28" color="#ddd"><Histogram /></el-icon>
        <span>未配置数据集</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { Histogram } from '@element-plus/icons-vue'
import ChartDispatcher from '@/databi-core/renderers/ChartDispatcher.vue'
import type { DashboardWidget, GlobalStyle, FilterConfig } from '@/databi-core/types'

const props = withDefaults(defineProps<{
  widget: DashboardWidget
  globalStyle?: GlobalStyle
  /** 外部注入的额外过滤器（联动/全局筛选传入） */
  extraFilters?: FilterConfig[]
  dark?: boolean
}>(), {
  extraFilters: () => [],
  dark: false
})

const emit = defineEmits<{
  chartClick: [payload: { sourceId: string; field: string; value: any }]
  drillDown: [payload: { field: string; value: any }]
}>()

// 数据
const chartRows = ref<any[]>([])
const loading = ref(false)
const drillPath = ref<{ field: string; value: any }[]>([])

// 当前钻取维度
const effectiveChartType = computed(() => props.widget.chartConfig?.chartType || 'column')

const chartDimensions = computed(() => {
  const dims = props.widget.chartConfig?.dimensions.map(d => d.field) || []
  if (props.widget.style.enableDrill && props.widget.style.drillFields?.length) {
    const depth = drillPath.value.length
    const drillField = props.widget.style.drillFields[depth]
    if (drillField) return [drillField, ...dims.slice(1)]
  }
  return dims
})

const chartMetrics = computed(() => props.widget.chartConfig?.metrics.map(m => m.field) || [])

const hasData = computed(() => !!props.widget.chartConfig?.datasetId || !!props.widget.chartId)

const mergedStyleConfig = computed(() => ({
  ...(props.globalStyle || {}),
  ...props.widget.style,
}))

const showTitle = computed(() => {
  const gs = props.globalStyle || {}
  return (props.widget.style.titleShow ?? gs.titleShow) !== false
})

const titleStyle = computed(() => ({
  fontSize: (props.widget.style.titleFontSize || props.globalStyle?.titleFontSize || 14) + 'px',
  color: props.widget.style.titleColor || props.globalStyle?.titleColor || '#303133',
  fontWeight: 600
}))

const containerStyle = computed(() => ({
  background: props.widget.style.bgColor || 'transparent',
  borderRadius: (props.widget.style.borderRadius || 0) + 'px',
  padding: (props.widget.style.padding || 8) + 'px',
  boxShadow: props.widget.style.shadow || 'none',
  border: props.widget.style.borderWidth
    ? `${props.widget.style.borderWidth}px ${props.widget.style.borderStyle || 'solid'} ${props.widget.style.borderColor || '#e8e8e8'}`
    : 'none'
}))

// 数据加载
async function fetchData() {
  const cfg = props.widget.chartConfig
  if (!cfg?.datasetId && !props.widget.chartId) return
  loading.value = true
  try {
    // 合并过滤器：基础 + 联动 + 钻取
    const baseFilters = [...(cfg?.filters || [])]
    const drillFilters = drillPath.value.map(d => ({ field: d.field, operator: '=' as const, value: d.value }))
    const allFilters = [...baseFilters, ...drillFilters, ...props.extraFilters]

    // TODO: 调用 chart data API
    // const res = await ChartApi.previewChartData({ ...cfg, filters: allFilters })
    // chartRows.value = res.rows || []
    chartRows.value = []
  } catch { chartRows.value = [] }
  finally { loading.value = false }
}

// 图表点击联动/钻取
function onChartClick(payload: { dimensionName: string; dimensionValue: any }) {
  const style = props.widget.style

  // 钻取
  if (style.enableDrill && style.drillFields?.length) {
    const depth = drillPath.value.length
    if (depth < style.drillFields.length - 1) {
      drillPath.value.push({ field: chartDimensions.value[0], value: payload.dimensionValue })
      fetchData()
      return
    }
  }

  // 联动
  if (style.enableLinkage && style.linkageDimension) {
    emit('chartClick', {
      sourceId: props.widget.id,
      field: style.linkageDimension,
      value: payload.dimensionValue
    })
  }
}

function drillUp() {
  drillPath.value.pop()
  fetchData()
}

// 自动刷新
let refreshTimer: ReturnType<typeof setInterval> | null = null

function setupRefresh() {
  if (refreshTimer) { clearInterval(refreshTimer); refreshTimer = null }
  const interval = props.widget.style.refreshInterval
  if (interval && interval > 0) {
    refreshTimer = setInterval(fetchData, interval * 1000)
  }
}

watch(() => props.widget.style.refreshInterval, setupRefresh)
watch(() => props.extraFilters, fetchData, { deep: true })
watch(() => props.widget.chartConfig, fetchData, { deep: true })

onMounted(() => { fetchData(); setupRefresh() })
onUnmounted(() => { if (refreshTimer) clearInterval(refreshTimer) })
</script>

<style scoped lang="scss">
.chart-widget {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  overflow: hidden;
  box-sizing: border-box;
}

.widget-title {
  flex-shrink: 0;
  padding: 0 0 6px 0;
  line-height: 1.4;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.drill-breadcrumb {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #909399;
  padding-bottom: 4px;
  border-bottom: 1px solid #f0f0f0;
  margin-bottom: 4px;
}

.drill-back {
  cursor: pointer;
  color: #5470c6;
  &:hover { text-decoration: underline; }
}

.chart-area {
  flex: 1;
  overflow: hidden;
  position: relative;
}

.no-dataset {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #c0c4cc;
  font-size: 12px;
}
</style>
