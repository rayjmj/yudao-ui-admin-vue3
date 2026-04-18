<template>
  <div class="chart-dispatcher" v-loading="loading">
    <!-- S2 表格 -->
    <S2TableRenderer
      v-if="renderType === 's2'"
      :table-type="chartType as any"
      :rows="rows"
      :dimensions="dimensions"
      :metrics="metrics"
      :column-dimension="dimensions[dimensions.length - 1]"
      :style-config="styleConfig"
    />
    <!-- L7 地图 -->
    <L7MapRenderer
      v-else-if="renderType === 'l7'"
      :map-type="chartType"
      :rows="rows"
      :dimensions="dimensions"
      :metrics="metrics"
      :style-config="styleConfig"
    />
    <!-- G2Plot（支持最多图表类型） -->
    <G2PlotRenderer
      v-else-if="renderType === 'g2plot'"
      :chart-type="chartType"
      :rows="rows"
      :dimensions="dimensions"
      :metrics="metrics"
      :style-config="styleConfig"
      @chart-click="(p) => emit('chartClick', p)"
    />
    <!-- 指标卡（自绘，视觉质量优于 ECharts） -->
    <div v-else-if="renderType === 'metric'" class="metric-card">
      <div class="metric-card__value" :style="metricValueStyle">
        {{ formatMetricValue(metricValue) }}
      </div>
      <div v-if="metricLabel" class="metric-card__label">{{ metricLabel }}</div>
      <div v-if="metricCompare" class="metric-card__compare" :class="metricCompare.direction">
        <Icon :icon="metricCompare.direction === 'up' ? 'ep:top' : 'ep:bottom'" :size="12" />
        <span>{{ metricCompare.percent }}%</span>
      </div>
    </div>
    <!-- ECharts 回退（用于 ECharts 独有图表如 kline 等） -->
    <div v-else ref="echartsRef" class="echarts-fallback"></div>
  </div>
</template>

<script setup lang="ts">
import * as echarts from 'echarts'
import 'echarts-liquidfill'
import 'echarts-wordcloud'
import G2PlotRenderer from './G2PlotRenderer.vue'
import S2TableRenderer from './S2TableRenderer.vue'
import L7MapRenderer from './L7MapRenderer.vue'

defineOptions({ name: 'ChartDispatcher' })

const props = defineProps<{
  chartType: string
  rows: any[]
  dimensions: string[]
  metrics: string[]
  /** 后端返回的原始 ECharts option（回退用） */
  echartsOption?: any
  styleConfig?: any
}>()

const emit = defineEmits<{
  chartClick: [payload: { dimensionName: string; dimensionValue: any; seriesName?: string }]
}>()

const loading = ref(false)
const echartsRef = ref<HTMLDivElement>()
let echartsInstance: echarts.ECharts | null = null
let resizeObserver: ResizeObserver | null = null

/** 路由图表类型到最合适的渲染器 */
const renderType = computed<'g2plot' | 's2' | 'l7' | 'metric' | 'echarts'>(() => {
  const t = props.chartType
  // 表格类 → S2
  if (t === 'detail_table' || t === 'pivot_table') return 's2'
  // 地图类 → L7
  if (['china_map', 'province_map', 'flow_map', 'bubble_map', 'heat_map'].includes(t)) return 'l7'
  // 指标卡 → 自绘
  if (t === 'metric_card') return 'metric'
  // G2Plot 支持的图表
  const g2plotTypes = [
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
  ]
  if (g2plotTypes.includes(t)) return 'g2plot'
  return 'echarts'
})

// ─── 指标卡 ─────────────────────────────────────────────
const metricValue = computed(() => {
  if (!props.rows?.length) return 0
  const m = props.metrics[0]
  return Number(props.rows[0]?.[m] ?? 0)
})

const metricLabel = computed(() => {
  const sc = props.styleConfig || {}
  return sc.metricLabel || props.metrics[0] || ''
})

const metricCompare = computed(() => {
  const sc = props.styleConfig || {}
  if (!sc.showCompare) return null
  const prev = Number(props.rows[1]?.[props.metrics[0]] ?? 0)
  const curr = metricValue.value
  if (prev === 0) return null
  const pct = (((curr - prev) / prev) * 100).toFixed(2)
  return {
    direction: curr >= prev ? 'up' : 'down',
    percent: pct
  }
})

const metricValueStyle = computed(() => {
  const sc = props.styleConfig || {}
  return {
    fontSize: (sc.valueFontSize || 36) + 'px',
    color: sc.valueColor || '#1d2129',
    fontWeight: sc.valueFontWeight || 700
  }
})

const formatMetricValue = (val: number): string => {
  const sc = props.styleConfig || {}
  if (sc.metricFormatter === 'percent') return (val * 100).toFixed(sc.decimalPlaces ?? 1) + '%'
  if (sc.metricFormatter === 'currency') return '￥' + val.toFixed(sc.decimalPlaces ?? 2)
  const decimals = sc.decimalPlaces ?? 0
  const out = val.toFixed(decimals)
  if (sc.thousandSeparator !== false) {
    const [intPart, decPart] = out.split('.')
    return intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (decPart ? '.' + decPart : '')
  }
  return out
}

// ─── ECharts 回退 ────────────────────────────────────────
const renderECharts = () => {
  if (!echartsRef.value) return
  if (!props.echartsOption) return
  if (!echartsInstance) {
    echartsInstance = echarts.init(echartsRef.value)
    echartsInstance.on('click', (params: any) => {
      emit('chartClick', {
        dimensionName: params.seriesName || params.name || '',
        dimensionValue: params.name || params.value,
        seriesName: params.seriesName
      })
    })
  }
  echartsInstance.setOption(props.echartsOption, true)
}

watch(
  () => [renderType.value, props.echartsOption],
  async () => {
    if (renderType.value === 'echarts') {
      await nextTick()
      renderECharts()
    } else {
      echartsInstance?.dispose()
      echartsInstance = null
    }
  },
  { deep: true }
)

onMounted(() => {
  if (renderType.value === 'echarts') {
    nextTick(() => {
      renderECharts()
      if (echartsRef.value) {
        resizeObserver = new ResizeObserver(() => echartsInstance?.resize())
        resizeObserver.observe(echartsRef.value)
      }
    })
  }
})

onUnmounted(() => {
  resizeObserver?.disconnect()
  echartsInstance?.dispose()
  echartsInstance = null
})
</script>

<style scoped lang="scss">
.chart-dispatcher {
  width: 100%;
  height: 100%;
  min-height: 200px;
}

.echarts-fallback {
  width: 100%;
  height: 100%;
}

// ─── 指标卡样式 ─────────────────────────────────────────
.metric-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  gap: 8px;

  &__value {
    font-variant-numeric: tabular-nums;
    line-height: 1.1;
  }

  &__label {
    font-size: 14px;
    color: #86909c;
  }

  &__compare {
    display: flex;
    align-items: center;
    gap: 2px;
    padding: 2px 8px;
    font-size: 12px;
    border-radius: 10px;

    &.up {
      color: #00b42a;
      background: rgba(0, 180, 42, 0.08);
    }

    &.down {
      color: #f53f3f;
      background: rgba(245, 63, 63, 0.08);
    }
  }
}
</style>
