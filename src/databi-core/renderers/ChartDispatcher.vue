<template>
  <div class="chart-dispatcher" :class="{ 'is-dark': dark }" v-loading="loading">

    <!-- S2 表格（detail_table / pivot_table） -->
    <S2TableRenderer
      v-if="renderType === 's2'"
      :table-type="(chartType as any)"
      :rows="rows"
      :dimensions="dimensions"
      :metrics="metrics"
      :column-dimension="dimensions[dimensions.length - 1]"
      :style-config="styleConfig"
      :dark="dark"
      style="width:100%;height:100%"
    />

    <!-- L7 地图 -->
    <L7MapRenderer
      v-else-if="renderType === 'l7'"
      :map-type="chartType"
      :rows="rows"
      :dimensions="dimensions"
      :metrics="metrics"
      :style-config="styleConfig"
      style="width:100%;height:100%"
    />

    <!-- G2Plot -->
    <G2PlotRenderer
      v-else-if="renderType === 'g2plot'"
      :chart-type="chartType"
      :rows="rows"
      :dimensions="dimensions"
      :metrics="metrics"
      :style-config="styleConfig"
      :dark="dark"
      style="width:100%;height:100%"
      @chart-click="(p: any) => emit('chartClick', p)"
    />

    <!-- 指标卡（自绘） -->
    <MetricCardRenderer
      v-else-if="renderType === 'metric'"
      :value="metricValue"
      :label="metricLabel"
      :prev-value="prevValue"
      :style-config="styleConfig"
      :dark="dark"
      style="width:100%;height:100%"
    />

    <!-- ECharts 回退（kline、liquidfill 等 ECharts 独有） -->
    <div v-else ref="echartsRef" style="width:100%;height:100%" ></div>

    <!-- 无数据 -->
    <div v-if="!loading && isEmpty" class="chart-empty">
      <div class="chart-empty__icon">📊</div>
      <div class="chart-empty__text">暂无数据</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import * as echarts from 'echarts'
import 'echarts-liquidfill'
import 'echarts-wordcloud'
// @ts-ignore
import type { ECharts } from 'echarts'

// 渲染器（从原始 databi/components 目录引用，避免重复实现）
import G2PlotRenderer from '@/views/databi/components/G2PlotRenderer.vue'
import S2TableRenderer from '@/views/databi/components/S2TableRenderer.vue'
import L7MapRenderer from '@/views/databi/components/L7MapRenderer.vue'
import MetricCardRenderer from './MetricCardRenderer.vue'

defineOptions({ name: 'CoreChartDispatcher' })

const props = withDefaults(defineProps<{
  chartType: string
  rows: any[]
  dimensions: string[]
  metrics: string[]
  echartsOption?: any
  styleConfig?: Record<string, any>
  loading?: boolean
  dark?: boolean             // 大屏深色主题
  theme?: string             // ECharts 主题名
}>(), {
  rows: () => [],
  dimensions: () => [],
  metrics: () => [],
  loading: false,
  dark: false
})

const emit = defineEmits<{
  chartClick: [payload: { dimensionName: string; dimensionValue: any; seriesName?: string }]
}>()

// ─── 路由 ───────────────────────────────────────────────────────────────────
const G2PLOT_TYPES = new Set([
  'column', 'bar', 'line', 'area',
  'stacked_column', 'stacked_bar', 'stacked_line', 'stacked_area',
  'percent_bar', 'percent_area', 'percentage_bar_stack_horizontal',
  'bar_group', 'bar_stack_horizontal', 'bar_range', 'bidirectional_bar',
  'waterfall', 'pie', 'doughnut', 'nightingale_rose', 'pie_donut_rose',
  'radar', 'funnel', 'gauge', 'liquid_fill',
  'scatter', 'bubble', 'multi_scatter', 'quadrant',
  'heatmap', 'treemap', 'circle_packing', 'sunburst',
  'wordcloud', 'boxplot', 'sankey',
  'chart_mix', 'dual_axis', 'kline', 'stock_line',
  'bullet_graph', 'progress_bar'
])

const L7_TYPES = new Set(['china_map', 'province_map', 'flow_map', 'bubble_map', 'heat_map', 'heat_map_geo'])
const S2_TYPES = new Set(['detail_table', 'pivot_table'])

const renderType = computed<'g2plot' | 's2' | 'l7' | 'metric' | 'echarts'>(() => {
  const t = props.chartType
  if (S2_TYPES.has(t)) return 's2'
  if (L7_TYPES.has(t)) return 'l7'
  if (t === 'metric_card') return 'metric'
  if (G2PLOT_TYPES.has(t)) return 'g2plot'
  return 'echarts'
})

// ─── 空数据判断 ──────────────────────────────────────────────────────────────
const isEmpty = computed(() => !props.rows?.length && renderType.value !== 'metric')

// ─── 指标卡数据 ──────────────────────────────────────────────────────────────
const metricValue = computed(() => Number(props.rows[0]?.[props.metrics[0]] ?? 0))
const prevValue = computed(() => Number(props.rows[1]?.[props.metrics[0]] ?? undefined))
const metricLabel = computed(() => props.styleConfig?.metricLabel || props.metrics[0] || '')

// ─── ECharts 回退 ───────────────────────────────────────────────────────────
const echartsRef = ref<HTMLDivElement>()
let echartsInstance: ECharts | null = null
let resizeObserver: ResizeObserver | null = null

function initECharts() {
  if (!echartsRef.value) return
  const theme = props.dark ? 'dark' : (props.theme || undefined)
  echartsInstance = echarts.init(echartsRef.value, theme)
  echartsInstance.on('click', (params: any) => {
    emit('chartClick', {
      dimensionName: props.dimensions[0] || params.seriesName || '',
      dimensionValue: params.name || params.value,
      seriesName: params.seriesName
    })
  })
  resizeObserver = new ResizeObserver(() => echartsInstance?.resize())
  resizeObserver.observe(echartsRef.value)
}

function renderECharts() {
  if (!props.echartsOption) return
  if (!echartsInstance) initECharts()
  echartsInstance?.setOption(props.echartsOption, true)
}

watch(
  () => [renderType.value, props.echartsOption, props.dark],
  async () => {
    await nextTick()
    if (renderType.value === 'echarts') {
      if (!echartsInstance) initECharts()
      renderECharts()
    } else {
      resizeObserver?.disconnect()
      echartsInstance?.dispose()
      echartsInstance = null
    }
  },
  { deep: true }
)

onMounted(() => {
  if (renderType.value === 'echarts') {
    nextTick(() => renderECharts())
  }
})

onUnmounted(() => {
  resizeObserver?.disconnect()
  echartsInstance?.dispose()
  echartsInstance = null
})
</script>

<style scoped>
.chart-dispatcher {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.chart-empty {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  pointer-events: none;
}

.chart-empty__icon {
  font-size: 32px;
  opacity: 0.3;
}

.chart-empty__text {
  font-size: 13px;
  color: #909399;
}

.is-dark .chart-empty__text { color: rgb(255 255 255 / 35%); }
</style>
