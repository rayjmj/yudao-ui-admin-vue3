<template>
  <div ref="containerRef" class="g2plot-renderer" v-loading="loading"></div>
</template>

<script setup lang="ts">
/**
 * G2Plot 统一渲染器 —— 对标 DataEase 的 AntV 体系
 * 支持 40+ 图表类型，每种图表在 getPlotClass() 里映射到具体 G2Plot 类
 */

defineOptions({ name: 'G2PlotRenderer' })

const props = defineProps<{
  chartType: string
  /** 原始行数据：[ { dim: '2024-01', metric1: 100, metric2: 50 }, ... ] */
  rows: any[]
  /** 维度字段（按顺序，第一个为主维度） */
  dimensions: string[]
  /** 指标字段（按顺序） */
  metrics: string[]
  /** 样式配置 */
  styleConfig?: any
  /** 高度 */
  height?: number | string
}>()

const emit = defineEmits<{
  chartClick: [payload: { dimensionName: string; dimensionValue: any; seriesName?: string }]
}>()

const containerRef = ref<HTMLDivElement>()
const loading = ref(false)
let plotInstance: any = null
let resizeObserver: ResizeObserver | null = null

/** 将业务 chartType 映射到 G2Plot 类 */
const resolvePlotType = (t: string): string => {
  const map: Record<string, string> = {
    column: 'Column',
    stacked_column: 'Column',
    percent_bar: 'Column',
    bar_group: 'Column',
    bar: 'Bar',
    stacked_bar: 'Bar',
    bar_stack_horizontal: 'Bar',
    percentage_bar_stack_horizontal: 'Bar',
    bar_range: 'Bar',
    waterfall: 'Waterfall',
    line: 'Line',
    stacked_line: 'Line',
    area: 'Area',
    stacked_area: 'Area',
    percent_area: 'Area',
    pie: 'Pie',
    doughnut: 'Pie',
    nightingale_rose: 'Pie',
    pie_donut_rose: 'Pie',
    radar: 'Radar',
    funnel: 'Funnel',
    gauge: 'Gauge',
    liquid_fill: 'Liquid',
    scatter: 'Scatter',
    bubble: 'Scatter',
    multi_scatter: 'Scatter',
    quadrant: 'Scatter',
    heatmap: 'Heatmap',
    treemap: 'Treemap',
    circle_packing: 'CirclePacking',
    sunburst: 'Sunburst',
    wordcloud: 'WordCloud',
    boxplot: 'Box',
    sankey: 'Sankey',
    bullet_graph: 'Bullet',
    bidirectional_bar: 'BidirectionalBar',
    stock_line: 'Stock',
    chart_mix: 'DualAxes',
    dual_axis: 'DualAxes',
    kline: 'Stock',
    progress_bar: 'Progress'
  }
  return map[t] || 'Column'
}

/** 构造 G2Plot 配置 */
const buildConfig = (): { Plot: any; config: any } | null => {
  const t = props.chartType
  const rows = props.rows || []
  const dim = props.dimensions[0]
  const metric = props.metrics[0]
  const sc = props.styleConfig || {}
  const baseTheme = sc.colorScheme ? { theme: { colors10: sc.colorScheme } } : {}

  // 柱状图系列
  if (['column', 'stacked_column', 'percent_bar', 'bar_group'].includes(t)) {
    const data: any[] = []
    rows.forEach((r) => {
      props.metrics.forEach((m) => {
        data.push({ [dim]: r[dim], metric: Number(r[m] ?? 0), series: m })
      })
    })
    return {
      Plot: 'Column',
      config: {
        data,
        xField: dim,
        yField: 'metric',
        seriesField: props.metrics.length > 1 ? 'series' : undefined,
        isStack: t === 'stacked_column',
        isPercent: t === 'percent_bar',
        isGroup: t === 'bar_group',
        label: sc.showLabel !== false ? { position: 'middle' } : false,
        legend: sc.showLegend !== false ? { position: sc.legendPosition || 'top' } : false,
        tooltip: sc.showTooltip !== false,
        animation: { appear: { duration: 600 } },
        ...baseTheme
      }
    }
  }

  // 条形图系列
  if (['bar', 'stacked_bar', 'bar_stack_horizontal', 'percentage_bar_stack_horizontal', 'bidirectional_bar'].includes(t)) {
    const data: any[] = []
    rows.forEach((r) => {
      props.metrics.forEach((m) => {
        data.push({ [dim]: r[dim], metric: Number(r[m] ?? 0), series: m })
      })
    })
    return {
      Plot: t === 'bidirectional_bar' ? 'BidirectionalBar' : 'Bar',
      config: {
        data,
        xField: t === 'bidirectional_bar' ? dim : 'metric',
        yField: t === 'bidirectional_bar' ? undefined : dim,
        seriesField: props.metrics.length > 1 ? 'series' : undefined,
        isStack: t === 'stacked_bar' || t === 'bar_stack_horizontal',
        isPercent: t === 'percentage_bar_stack_horizontal',
        ...(t === 'bidirectional_bar' ? { yField: [props.metrics[0], props.metrics[1]] } : {}),
        legend: sc.showLegend !== false ? { position: sc.legendPosition || 'top' } : false,
        ...baseTheme
      }
    }
  }

  // 折线/面积图
  if (['line', 'stacked_line', 'area', 'stacked_area', 'percent_area'].includes(t)) {
    const data: any[] = []
    rows.forEach((r) => {
      props.metrics.forEach((m) => {
        data.push({ [dim]: r[dim], metric: Number(r[m] ?? 0), series: m })
      })
    })
    const isArea = t.includes('area')
    return {
      Plot: isArea ? 'Area' : 'Line',
      config: {
        data,
        xField: dim,
        yField: 'metric',
        seriesField: props.metrics.length > 1 ? 'series' : undefined,
        isStack: t === 'stacked_line' || t === 'stacked_area',
        isPercent: t === 'percent_area',
        smooth: sc.smooth !== false,
        point: sc.showPoint ? { size: 4 } : undefined,
        legend: sc.showLegend !== false ? { position: sc.legendPosition || 'top' } : false,
        ...baseTheme
      }
    }
  }

  // 饼图系列
  if (['pie', 'doughnut', 'nightingale_rose', 'pie_donut_rose'].includes(t)) {
    const data = rows.map((r) => ({ type: String(r[dim] ?? ''), value: Number(r[metric] ?? 0) }))
    return {
      Plot: 'Pie',
      config: {
        data,
        angleField: 'value',
        colorField: 'type',
        radius: 0.85,
        innerRadius: t === 'doughnut' || t === 'pie_donut_rose' ? 0.45 : 0,
        statistic: t === 'doughnut' ? { title: { content: '总计' }, content: {} } : undefined,
        label: sc.showLabel !== false ? { type: 'outer', content: '{name} {percentage}' } : false,
        legend: sc.showLegend !== false ? { position: sc.legendPosition || 'right' } : false,
        ...baseTheme
      }
    }
  }

  // 雷达图
  if (t === 'radar') {
    const data: any[] = []
    rows.forEach((r) => {
      props.metrics.forEach((m) => {
        data.push({ name: String(r[dim]), metric: m, value: Number(r[m] ?? 0) })
      })
    })
    return {
      Plot: 'Radar',
      config: {
        data,
        xField: 'metric',
        yField: 'value',
        seriesField: 'name',
        area: {},
        point: { size: 2 },
        ...baseTheme
      }
    }
  }

  // 漏斗
  if (t === 'funnel') {
    const data = rows.map((r) => ({ stage: String(r[dim] ?? ''), value: Number(r[metric] ?? 0) }))
    return {
      Plot: 'Funnel',
      config: {
        data,
        xField: 'stage',
        yField: 'value',
        label: { formatter: (d: any) => `${d.stage}: ${d.value}` },
        ...baseTheme
      }
    }
  }

  // 仪表盘
  if (t === 'gauge') {
    const val = Number(rows[0]?.[metric] ?? 0)
    const max = sc.gaugeMax || 100
    return {
      Plot: 'Gauge',
      config: {
        percent: val / max,
        range: { color: 'l(0) 0:#B8E1FF 1:#3370FF' },
        indicator: { pointer: { style: { stroke: '#D0D0D0' } }, pin: { style: { stroke: '#D0D0D0' } } },
        statistic: {
          content: { formatter: () => `${val}`, style: { fontSize: '36px', lineHeight: 1 } }
        },
        ...baseTheme
      }
    }
  }

  // 水球
  if (t === 'liquid_fill') {
    const val = Number(rows[0]?.[metric] ?? 0)
    return {
      Plot: 'Liquid',
      config: { percent: val / 100, outline: { border: 4, distance: 8 }, wave: { length: 128 }, ...baseTheme }
    }
  }

  // 散点/气泡
  if (['scatter', 'bubble', 'multi_scatter', 'quadrant'].includes(t)) {
    const sizeField = props.metrics[2]
    const data = rows.map((r) => ({
      x: Number(r[props.metrics[0]] ?? 0),
      y: Number(r[props.metrics[1]] ?? 0),
      ...(sizeField ? { size: Number(r[sizeField] ?? 10) } : {}),
      name: String(r[dim] ?? '')
    }))
    const xMid = data.reduce((s, d) => s + d.x, 0) / (data.length || 1)
    const yMid = data.reduce((s, d) => s + d.y, 0) / (data.length || 1)
    return {
      Plot: 'Scatter',
      config: {
        data,
        xField: 'x',
        yField: 'y',
        sizeField: sizeField ? 'size' : undefined,
        colorField: 'name',
        size: sizeField ? [6, 30] : 6,
        shape: 'circle',
        ...(t === 'quadrant' ? {
          annotations: [
            { type: 'line', start: [xMid, 'min'], end: [xMid, 'max'], style: { stroke: '#86909c', lineDash: [4, 4] } },
            { type: 'line', start: ['min', yMid], end: ['max', yMid], style: { stroke: '#86909c', lineDash: [4, 4] } }
          ]
        } : {}),
        ...baseTheme
      }
    }
  }

  // 瀑布图
  if (t === 'waterfall') {
    const data = rows.map((r) => ({ type: String(r[dim] ?? ''), value: Number(r[metric] ?? 0) }))
    return {
      Plot: 'Waterfall',
      config: { data, xField: 'type', yField: 'value', total: { label: '总计' }, ...baseTheme }
    }
  }

  // 热力图
  if (t === 'heatmap') {
    const xField = props.dimensions[0]
    const yField = props.dimensions[1] || xField
    const data = rows.map((r) => ({
      [xField]: r[xField],
      [yField]: r[yField],
      value: Number(r[metric] ?? 0)
    }))
    return {
      Plot: 'Heatmap',
      config: {
        data,
        xField,
        yField,
        colorField: 'value',
        sizeField: 'value',
        shape: 'square',
        color: ['#BAE7FF', '#1890FF', '#0050B3'],
        ...baseTheme
      }
    }
  }

  // 矩形树图
  if (t === 'treemap' || t === 'circle_packing') {
    const data = {
      name: 'root',
      children: rows.map((r) => ({ name: String(r[dim] ?? ''), value: Number(r[metric] ?? 0) }))
    }
    return {
      Plot: t === 'circle_packing' ? 'CirclePacking' : 'Treemap',
      config: { data, colorField: 'name', ...baseTheme }
    }
  }

  // 旭日图
  if (t === 'sunburst') {
    const data = {
      name: 'root',
      children: rows.map((r) => ({ name: String(r[dim] ?? ''), value: Number(r[metric] ?? 0) }))
    }
    return { Plot: 'Sunburst', config: { data, ...baseTheme } }
  }

  // 词云
  if (t === 'wordcloud') {
    const data = rows.map((r) => ({ text: String(r[dim] ?? ''), value: Number(r[metric] ?? 0) }))
    return {
      Plot: 'WordCloud',
      config: {
        data,
        wordField: 'text',
        weightField: 'value',
        colorField: 'text',
        wordStyle: { fontFamily: 'Verdana', fontSize: [12, 60], rotation: [-90, 90] }
      }
    }
  }

  // 箱线图
  if (t === 'boxplot') {
    const data = rows.map((r) => ({
      x: String(r[dim] ?? ''),
      low: Number(r[props.metrics[0]] ?? 0),
      q1: Number(r[props.metrics[1]] ?? 0),
      median: Number(r[props.metrics[2]] ?? 0),
      q3: Number(r[props.metrics[3]] ?? 0),
      high: Number(r[props.metrics[4]] ?? 0)
    }))
    return {
      Plot: 'Box',
      config: { data, xField: 'x', yField: ['low', 'q1', 'median', 'q3', 'high'], ...baseTheme }
    }
  }

  // 桑基图
  if (t === 'sankey') {
    const data = rows.map((r) => ({
      source: String(r[props.dimensions[0]] ?? ''),
      target: String(r[props.dimensions[1]] ?? ''),
      value: Number(r[metric] ?? 0)
    }))
    return { Plot: 'Sankey', config: { data, sourceField: 'source', targetField: 'target', weightField: 'value', ...baseTheme } }
  }

  // 双轴图
  if (t === 'chart_mix' || t === 'dual_axis') {
    return {
      Plot: 'DualAxes',
      config: {
        data: [rows, rows],
        xField: dim,
        yField: [props.metrics[0], props.metrics[1] || props.metrics[0]],
        geometryOptions: [
          { geometry: 'column' },
          { geometry: 'line', smooth: true, lineStyle: { lineWidth: 2 } }
        ],
        ...baseTheme
      }
    }
  }

  // K 线
  if (t === 'kline' || t === 'stock_line') {
    const data = rows.map((r) => ({
      time: String(r[dim]),
      start: Number(r[props.metrics[0]] ?? 0),
      close: Number(r[props.metrics[1]] ?? 0),
      high: Number(r[props.metrics[2]] ?? 0),
      low: Number(r[props.metrics[3]] ?? 0)
    }))
    return { Plot: 'Stock', config: { data, xField: 'time', yField: ['start', 'close', 'high', 'low'], ...baseTheme } }
  }

  // 子弹图
  if (t === 'bullet_graph') {
    const data = [{
      title: String(rows[0]?.[dim] ?? '指标'),
      ranges: [Number(rows[0]?.[props.metrics[2]] ?? 100)],
      measures: [Number(rows[0]?.[metric] ?? 0)],
      target: Number(rows[0]?.[props.metrics[1]] ?? 80)
    }]
    return {
      Plot: 'Bullet',
      config: {
        data,
        measureField: 'measures',
        rangeField: 'ranges',
        targetField: 'target',
        xField: 'title',
        color: { range: '#f0efff', measure: '#5B8FF9', target: '#3D76DD' },
        ...baseTheme
      }
    }
  }

  // 进度条
  if (t === 'progress_bar') {
    const val = Number(rows[0]?.[metric] ?? 0)
    return { Plot: 'Progress', config: { percent: val / 100, barWidthRatio: 0.3, ...baseTheme } }
  }

  return null
}

const render = async () => {
  if (!containerRef.value) return
  if (!props.rows?.length || !props.dimensions.length) {
    plotInstance?.destroy()
    plotInstance = null
    return
  }
  loading.value = true
  try {
    const built = buildConfig()
    if (!built) return
    const G2Plot: any = await import('@antv/g2plot')
    const PlotClass = (G2Plot as any)[built.Plot]
    if (!PlotClass) return
    if (plotInstance) {
      plotInstance.destroy()
      plotInstance = null
    }
    plotInstance = new PlotClass(containerRef.value, built.config)
    plotInstance.render()
    // 点击事件（用于联动/下钻）
    plotInstance.on?.('element:click', (ev: any) => {
      const d = ev?.data?.data
      if (d) {
        emit('chartClick', {
          dimensionName: props.dimensions[0] || '',
          dimensionValue: d[props.dimensions[0]] || d.type || d.name,
          seriesName: d.series
        })
      }
    })
  } catch (e) {
    console.error('[G2PlotRenderer] render error', e)
  } finally {
    loading.value = false
  }
}

watch(
  () => [props.chartType, props.rows, props.dimensions, props.metrics, props.styleConfig],
  () => render(),
  { deep: true }
)

onMounted(() => {
  render()
  if (containerRef.value) {
    resizeObserver = new ResizeObserver(() => {
      plotInstance?.changeSize?.(
        containerRef.value!.clientWidth,
        containerRef.value!.clientHeight
      )
    })
    resizeObserver.observe(containerRef.value)
  }
})

onUnmounted(() => {
  resizeObserver?.disconnect()
  plotInstance?.destroy()
  plotInstance = null
})
</script>

<style scoped lang="scss">
.g2plot-renderer {
  width: 100%;
  height: 100%;
  min-height: 200px;
}
</style>
