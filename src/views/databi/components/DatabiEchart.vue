<template>
  <div ref="chartRef" :style="{ width: '100%', height: height }" v-loading="loading" ></div>
</template>

<script setup lang="ts">
import * as echarts from 'echarts'

const props = withDefaults(defineProps<{
  option?: any
  height?: string
  loading?: boolean
  theme?: string
}>(), {
  height: '100%',
  loading: false,
  theme: ''
})

const chartRef = ref<HTMLDivElement>()
let chartInstance: echarts.ECharts | null = null
let resizeObserver: ResizeObserver | null = null

const initChart = () => {
  if (!chartRef.value) return
  chartInstance = echarts.init(chartRef.value, props.theme || undefined)
  if (props.option) {
    chartInstance.setOption(props.option, true)
  }
}

watch(() => props.option, (newOption) => {
  if (!chartInstance) {
    initChart()
    return
  }
  if (newOption) {
    chartInstance.setOption(newOption, true)
  } else {
    chartInstance.clear()
  }
}, { deep: true })

watch(() => props.theme, () => {
  chartInstance?.dispose()
  initChart()
})

onMounted(() => {
  nextTick(() => {
    initChart()
    if (chartRef.value) {
      resizeObserver = new ResizeObserver(() => {
        chartInstance?.resize()
      })
      resizeObserver.observe(chartRef.value)
    }
  })
})

onUnmounted(() => {
  resizeObserver?.disconnect()
  chartInstance?.dispose()
  chartInstance = null
})

const getInstance = () => chartInstance
defineExpose({ getInstance })
</script>
