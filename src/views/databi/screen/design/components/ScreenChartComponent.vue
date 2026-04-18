<template>
  <div class="screen-chart-comp" v-loading="loading">
    <div v-if="error" class="comp-error">{{ error }}</div>
    <div v-else-if="!hasData" class="comp-empty">
      <Icon icon="ep:data-analysis" :size="28" style="color: rgba(255,255,255,0.2)" />
      <span>请配置图表</span>
    </div>
    <div v-else ref="chartRef" class="comp-chart"></div>
  </div>
</template>

<script setup lang="ts">
import * as echarts from 'echarts'
import { ChartApi } from '@/api/databi/chart'

const props = defineProps<{ component: any }>()
const chartRef = ref<HTMLDivElement>()
const loading = ref(false)
const error = ref('')
const hasData = ref(false)
let chart: echarts.ECharts | null = null
let observer: ResizeObserver | null = null
let debounceTimer: any = null

const hasInlineConfig = (c: any) => {
  const cc = c?.config?.chartConfig
  return cc && cc.datasetId && cc.chartType
}

const loadData = async () => {
  const c = props.component
  if (hasInlineConfig(c)) {
    await loadInlineData(c.config.chartConfig)
  } else if (c?.chartId) {
    await loadChartData(c.chartId)
  }
}

const loadInlineData = async (chartConfig: any) => {
  if ((!chartConfig.dimensions || chartConfig.dimensions.length === 0) &&
      (!chartConfig.metrics || chartConfig.metrics.length === 0)) {
    hasData.value = false
    return
  }
  loading.value = true; error.value = ''
  try {
    const res = await ChartApi.previewChartData({
      name: 'inline-preview',
      chartType: chartConfig.chartType,
      datasetId: chartConfig.datasetId,
      dimensions: chartConfig.dimensions,
      metrics: chartConfig.metrics,
      filters: chartConfig.filters,
      sorts: chartConfig.sorts,
      styleConfig: chartConfig.styleConfig,
      nullHandling: chartConfig.nullHandling,
      resultLimit: chartConfig.resultLimit
    })
    hasData.value = true
    nextTick(() => renderChart(res.option || {}))
  } catch (e: any) { error.value = e.message || '预览失败' }
  finally { loading.value = false }
}

const loadChartData = async (chartId: number) => {
  loading.value = true; error.value = ''
  try {
    const res = await ChartApi.getChartData(chartId)
    hasData.value = true
    nextTick(() => renderChart(res.option || {}))
  } catch (e: any) { error.value = e.message || '加载失败' }
  finally { loading.value = false }
}

const renderChart = (option: any) => {
  if (!chartRef.value) return
  if (!chart) chart = echarts.init(chartRef.value, 'dark')
  chart.setOption(option, true)
}

const debouncedLoad = () => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(loadData, 600)
}

// Watch chartRef to set up ResizeObserver when the DOM element appears
watch(chartRef, (el) => {
  if (el && !observer) {
    observer = new ResizeObserver(() => chart?.resize())
    observer.observe(el)
  }
})

watch(
  () => {
    const c = props.component
    if (hasInlineConfig(c)) return JSON.stringify(c.config.chartConfig)
    return c?.chartId
  },
  (newVal, oldVal) => {
    if (newVal === oldVal) return
    if (hasInlineConfig(props.component)) debouncedLoad()
    else loadData()
  }
)

onMounted(() => {
  loadData()
})

onUnmounted(() => {
  observer?.disconnect()
  chart?.dispose()
  clearTimeout(debounceTimer)
})
</script>

<style scoped lang="scss">
.screen-chart-comp, .comp-chart { width: 100%; height: 100%; }
.comp-error { color: #ff4d4f; display: flex; align-items: center; justify-content: center; height: 100%; font-size: 12px; }
.comp-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: rgba(255, 255, 255, 0.3);
  font-size: 12px;
  gap: 6px;
}
</style>
