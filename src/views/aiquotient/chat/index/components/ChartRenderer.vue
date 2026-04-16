<template>
  <div class="aq-chart-wrapper" :class="isDark ? 'aq-chart-dark' : 'aq-chart-light'">
    <div ref="chartRef" class="aq-chart-canvas"></div>
  </div>
</template>
<script lang="ts" setup>
import * as echarts from 'echarts'

defineOptions({ name: 'ChartRenderer' })

const props = defineProps<{
  config: string
  sqlData?: string
  isDark?: boolean
}>()

const chartRef = ref<HTMLElement>()
let chartInstance: echarts.ECharts | null = null

/**
 * 从行中取指定字段值，兼容数组行和对象行
 */
const getVal = (row: any, field: string, columns: string[]) => {
  if (Array.isArray(row)) {
    return row[columns.indexOf(field)]
  }
  return row[field]
}

/**
 * 将图表元数据 + 查询数据 → ECharts option
 */
const buildEChartsOption = (meta: any, data: any): any => {
  const chartType = meta.type || 'column'
  const title = meta.title || ''
  const axis = meta.axis || {}
  const xField = axis.x
  const yField = axis.y
  const seriesField = axis.series

  // 解析列名（兼容 string[] 和 ColumnMeta[]）
  const rawColumns = data.columns || []
  const columns: string[] = rawColumns.map((c: any) => (typeof c === 'string' ? c : c.name))
  const rows = data.rows || []

  if (rows.length === 0) return null

  const xData = rows.map((row: any) => String(getVal(row, xField, columns) ?? ''))

  // ===== 饼图 =====
  if (chartType === 'pie') {
    const pieData = rows.map((row: any) => ({
      name: String(getVal(row, xField, columns) ?? ''),
      value: Number(getVal(row, yField, columns) ?? 0)
    }))
    return {
      title: { text: title, left: 'center', textStyle: { fontSize: 14, fontWeight: 500 } },
      tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
      legend: { bottom: 0, type: 'scroll' },
      series: [{
        type: 'pie', data: pieData, radius: ['40%', '65%'],
        itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 }
      }]
    }
  }

  // ===== 折线图 / 柱状图 / 条形图 =====
  const echartsType = chartType === 'column' ? 'bar' : chartType

  // 多系列
  if (seriesField) {
    const uniqueX = [...new Set(xData)]
    const seriesMap = new Map<string, Map<string, number>>()
    rows.forEach((row: any) => {
      const sKey = String(getVal(row, seriesField, columns) ?? '')
      const xKey = String(getVal(row, xField, columns) ?? '')
      const yVal = Number(getVal(row, yField, columns) ?? 0)
      if (!seriesMap.has(sKey)) seriesMap.set(sKey, new Map())
      seriesMap.get(sKey)!.set(xKey, yVal)
    })
    const seriesList = Array.from(seriesMap.entries()).map(([name, dataMap]) => ({
      name,
      type: echartsType,
      data: uniqueX.map((x) => dataMap.get(x) ?? 0),
      smooth: chartType === 'line'
    }))
    return {
      title: { text: title, left: 'center', textStyle: { fontSize: 14, fontWeight: 500 } },
      tooltip: { trigger: 'axis' },
      legend: { top: 30, type: 'scroll' },
      xAxis: { type: 'category', data: uniqueX, axisLabel: { rotate: uniqueX.length > 8 ? 30 : 0 } },
      yAxis: { type: 'value' },
      series: seriesList
    }
  }

  // 单系列
  const yData = rows.map((row: any) => Number(getVal(row, yField, columns) ?? 0))

  // 条形图 (bar) 是横向的
  if (chartType === 'bar') {
    return {
      title: { text: title, left: 'center', textStyle: { fontSize: 14, fontWeight: 500 } },
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      xAxis: { type: 'value' },
      yAxis: { type: 'category', data: xData },
      series: [{ type: 'bar', data: yData, itemStyle: { borderRadius: [0, 4, 4, 0] } }]
    }
  }

  // 柱状图 (column) / 折线图 (line)
  return {
    title: { text: title, left: 'center', textStyle: { fontSize: 14, fontWeight: 500 } },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: xData, axisLabel: { rotate: xData.length > 8 ? 30 : 0 } },
    yAxis: { type: 'value' },
    series: [{
      type: echartsType,
      data: yData,
      smooth: chartType === 'line',
      areaStyle: chartType === 'line' ? { opacity: 0.08 } : undefined,
      itemStyle: chartType !== 'line' ? { borderRadius: [4, 4, 0, 0] } : undefined
    }]
  }
}

const initChart = () => {
  if (!chartRef.value || !props.config) return
  if (chartInstance) {
    chartInstance.dispose()
  }
  chartInstance = echarts.init(chartRef.value, props.isDark ? 'dark' : undefined)
  try {
    const config = JSON.parse(props.config)
    let option: any

    // 判断是元数据格式（有 axis + type）还是直接的 ECharts option
    if (config.axis && config.type) {
      // 元数据格式：需要结合 sqlData 构建 ECharts option
      if (!props.sqlData) {
        console.warn('Chart metadata received but no sqlData available')
        return
      }
      const data = JSON.parse(props.sqlData)
      option = buildEChartsOption(config, data)
      if (!option) {
        console.warn('Failed to build ECharts option: no data rows')
        return
      }
    } else {
      // 直接是 ECharts option（兼容旧格式）
      option = config
    }

    // 注入精致的默认样式
    const enhanced = {
      ...option,
      backgroundColor: 'transparent',
      grid: {
        top: option.title?.text ? 55 : 40,
        right: 24,
        bottom: 32,
        left: 24,
        containLabel: true,
        ...(option.grid || {})
      },
      tooltip: {
        trigger: option.tooltip?.trigger || 'axis',
        backgroundColor: props.isDark ? 'rgba(30,41,59,0.95)' : 'rgba(255,255,255,0.98)',
        borderColor: props.isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
        textStyle: {
          color: props.isDark ? '#e2e8f0' : '#334155',
          fontSize: 13
        },
        borderRadius: 8,
        padding: [8, 12],
        extraCssText: 'box-shadow: 0 4px 20px rgba(0,0,0,0.1);',
        ...(option.tooltip || {})
      }
    }
    chartInstance.setOption(enhanced)
  } catch (e) {
    console.error('Chart config parse error:', e)
  }
}

const handleResize = () => {
  chartInstance?.resize()
}

watch(
  () => [props.config, props.sqlData],
  () => {
    nextTick(() => {
      initChart()
    })
  }
)

watch(
  () => props.isDark,
  () => {
    nextTick(() => {
      initChart()
    })
  }
)

onMounted(() => {
  nextTick(() => {
    initChart()
  })
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  chartInstance?.dispose()
  chartInstance = null
})
</script>
<style scoped>
.aq-chart-wrapper {
  border-radius: 10px;
  overflow: hidden;
  transition: all 0.3s;
  padding: 8px 4px;
}
.aq-chart-light {
  background: linear-gradient(135deg, rgba(248, 250, 252, 0.8), rgba(241, 245, 249, 0.6));
  border: 1px solid rgba(0, 0, 0, 0.04);
}
.aq-chart-dark {
  background: rgba(15, 23, 42, 0.4);
  border: 1px solid rgba(255, 255, 255, 0.04);
}
.aq-chart-canvas {
  width: 100%;
  height: 380px;
}
</style>
