<template>
  <div class="metric-card" :class="[`metric-card--${layout}`, { 'is-dark': dark }]">
    <!-- 标题 -->
    <div v-if="showTitle && title" class="metric-card__title" :style="titleStyle">{{ title }}</div>

    <!-- 主数值 -->
    <div class="metric-card__value" :style="valueStyle">{{ formattedValue }}</div>

    <!-- 比较值（环比/同比） -->
    <div v-if="compareText" class="metric-card__compare" :class="compareDirection">
      <span class="compare-arrow">{{ compareDirection === 'up' ? '↑' : '↓' }}</span>
      <span>{{ compareText }}</span>
    </div>

    <!-- 标签 -->
    <div v-if="label" class="metric-card__label" :style="labelStyle">{{ label }}</div>

    <!-- 趋势迷你图（可选） -->
    <div v-if="showSparkline && sparklineRows.length > 1" ref="sparklineRef" class="metric-card__sparkline" ></div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import * as echarts from 'echarts'

defineOptions({ name: 'MetricCardRenderer' })

const props = withDefaults(defineProps<{
  value: number | string
  prevValue?: number
  label?: string
  styleConfig?: Record<string, any>
  dark?: boolean
  showSparkline?: boolean
  sparklineRows?: any[]
  sparklineField?: string
}>(), {
  value: 0,
  dark: false,
  showSparkline: false,
  sparklineRows: () => [],
})

const sc = computed(() => props.styleConfig || {})

const title = computed(() => sc.value.titleText || '')
const showTitle = computed(() => sc.value.titleShow !== false)
const layout = computed(() => sc.value.indicatorLayout || 'vertical')

const formattedValue = computed(() => {
  const v = Number(props.value)
  if (isNaN(v)) return String(props.value)
  const dec = sc.value.decimals ?? 0
  const out = v.toFixed(dec)
  const fmt = sc.value.thousandSep !== false
    ? out.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
    : out
  const unit = sc.value.unit || ''
  const prefix = sc.value.prefix || ''
  return prefix + fmt + unit
})

const compareDirection = computed(() => {
  if (props.prevValue === undefined || props.prevValue === 0) return null
  return Number(props.value) >= props.prevValue ? 'up' : 'down'
})

const compareText = computed(() => {
  if (!sc.value.showCompare || props.prevValue === undefined || props.prevValue === 0) return ''
  const diff = ((Number(props.value) - props.prevValue) / Math.abs(props.prevValue) * 100).toFixed(1)
  return `${Math.abs(Number(diff))}%`
})

const valueStyle = computed(() => ({
  fontSize: (sc.value.indicatorFontSize || 36) + 'px',
  color: sc.value.valueColor || (props.dark ? '#f0f0f0' : '#1d2129'),
  fontWeight: sc.value.valueFontWeight || 700,
  lineHeight: 1.1,
}))

const titleStyle = computed(() => ({
  fontSize: (sc.value.titleFontSize || 14) + 'px',
  color: sc.value.titleColor || (props.dark ? 'rgba(255,255,255,0.65)' : '#606266'),
}))

const labelStyle = computed(() => ({
  fontSize: (sc.value.labelFontSize || 13) + 'px',
  color: sc.value.labelColor || (props.dark ? 'rgba(255,255,255,0.45)' : '#909399'),
}))

// 迷你趋势图
const sparklineRef = ref<HTMLDivElement>()
let sparkInstance: any = null

function renderSparkline() {
  if (!props.showSparkline || !sparklineRef.value || !props.sparklineRows.length) return
  const field = props.sparklineField || Object.keys(props.sparklineRows[0] || {})[0]
  const data = props.sparklineRows.map(r => Number(r[field] ?? 0))
  if (!sparkInstance) {
    sparkInstance = echarts.init(sparklineRef.value, props.dark ? 'dark' : undefined)
  }
  sparkInstance.setOption({
    grid: { top: 2, right: 2, bottom: 2, left: 2 },
    xAxis: { type: 'category', show: false, data: data.map((_, i) => i) },
    yAxis: { type: 'value', show: false },
    series: [{ type: 'line', data, smooth: true, symbol: 'none', lineStyle: { width: 2, color: sc.value.sparklineColor || '#5470c6' }, areaStyle: { opacity: 0.1 } }]
  }, true)
}

watch(() => props.sparklineRows, () => nextTick(renderSparkline), { deep: true })
onMounted(() => nextTick(renderSparkline))
onUnmounted(() => { sparkInstance?.dispose() })
</script>

<style scoped>
.metric-card {
  display: flex;
  width: 100%;
  height: 100%;
  padding: 16px;
  text-align: center;
  box-sizing: border-box;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.metric-card--horizontal {
  flex-direction: row;
  text-align: left;
  gap: 16px;
}

.metric-card__value {
  letter-spacing: -0.5px;
}

.metric-card__title {
  font-size: 14px;
  opacity: 0.75;
}

.metric-card__label {
  font-size: 12px;
  opacity: 0.55;
}

.metric-card__compare {
  display: flex;
  align-items: center;
  gap: 2px;
  font-size: 12px;
  font-weight: 500;
}

.metric-card__compare.up { color: #52c41a; }

.metric-card__compare.down { color: #ff4d4f; }

.metric-card__sparkline {
  width: 100%;
  height: 40px;
  flex-shrink: 0;
}
</style>
