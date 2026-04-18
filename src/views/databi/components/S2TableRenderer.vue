<template>
  <div ref="containerRef" class="s2-renderer" v-loading="loading"></div>
</template>

<script setup lang="ts">
/**
 * S2 表格渲染器 —— 使用 AntV S2 真正的数据表格
 * 支持明细表 (TableSheet) 和透视表 (PivotSheet)
 */

defineOptions({ name: 'S2TableRenderer' })

const props = defineProps<{
  /** 表格类型：detail_table（明细表）或 pivot_table（透视表） */
  tableType: 'detail_table' | 'pivot_table'
  /** 数据行 */
  rows: any[]
  /** 维度字段（透视表会作为行维度） */
  dimensions: string[]
  /** 指标字段（透视表会作为数值字段） */
  metrics: string[]
  /** 最后一个维度作为列维度（仅透视表） */
  columnDimension?: string
  /** 样式配置 */
  styleConfig?: any
}>()

const containerRef = ref<HTMLDivElement>()
const loading = ref(false)
let sheet: any = null
let resizeObserver: ResizeObserver | null = null

const buildColumns = () => {
  if (props.tableType === 'detail_table') {
    return [...props.dimensions, ...props.metrics]
  }
  // 透视表：行维度作为 rows
  return props.columnDimension ? [props.columnDimension] : []
}

const render = async () => {
  if (!containerRef.value) return
  if (!props.rows?.length) {
    sheet?.destroy?.()
    sheet = null
    return
  }

  loading.value = true
  try {
    const s2 = await import('@antv/s2')
    const { TableSheet, PivotSheet, S2Event } = s2

    if (sheet) {
      sheet.destroy()
      sheet = null
    }

    const sc = props.styleConfig || {}
    const isPivot = props.tableType === 'pivot_table'

    // 构造 fields 配置
    const fields: any = {
      rows: isPivot ? props.dimensions : [],
      columns: isPivot ? (props.columnDimension ? [props.columnDimension] : []) : [...props.dimensions, ...props.metrics],
      values: props.metrics,
      valueInCols: true
    }

    // 构造 meta（字段显示名）
    const meta = [
      ...props.dimensions.map((d) => ({ field: d, name: d })),
      ...props.metrics.map((m) => ({ field: m, name: m }))
    ]

    const s2Options = {
      width: containerRef.value.clientWidth || 600,
      height: containerRef.value.clientHeight || 400,
      hierarchyType: 'grid',
      showSeriesNumber: sc.showSeriesNumber !== false,
      frozenColCount: sc.freezeFirstColumn ? 1 : 0,
      frozenRowHeader: true,
      tooltip: {
        showTooltip: sc.showTooltip !== false
      },
      style: {
        layoutWidthType: 'adaptive',
        cellCfg: {
          height: sc.rowHeight || 32
        },
        colCfg: {
          height: sc.headerHeight || 36
        }
      },
      interaction: {
        selectedCellsSpotlight: true,
        hoverHighlight: true
      },
      conditions: sc.conditionalStyles ? buildConditions(sc.conditionalStyles) : undefined,
      totals: sc.showTotal && isPivot ? {
        row: {
          showGrandTotals: true,
          showSubTotals: true,
          reverseLayout: true,
          reverseSubLayout: true,
          subTotalsDimensions: props.dimensions
        },
        col: {
          showGrandTotals: true,
          showSubTotals: true,
          reverseLayout: true,
          reverseSubLayout: true,
          subTotalsDimensions: props.columnDimension ? [props.columnDimension] : []
        }
      } : undefined
    }

    const s2DataConfig = { fields, meta, data: props.rows }

    sheet = isPivot
      ? new PivotSheet(containerRef.value, s2DataConfig, s2Options as any)
      : new TableSheet(containerRef.value, s2DataConfig, s2Options as any)

    // 深色主题
    if (sc.dark) {
      sheet.setThemeCfg({ name: 'dark' })
    }

    sheet.render()
  } catch (e) {
    console.error('[S2TableRenderer] render error', e)
  } finally {
    loading.value = false
  }
}

/** 构造条件格式配置 */
const buildConditions = (conditionalStyles: Record<string, any[]>) => {
  const text: any[] = []
  const background: any[] = []
  for (const field in conditionalStyles) {
    const rules = conditionalStyles[field]
    for (const rule of rules) {
      const mapping = (val: any) => {
        const num = Number(val)
        if (isNaN(num)) return null
        const match =
          (rule.operator === '>' && num > rule.threshold) ||
          (rule.operator === '>=' && num >= rule.threshold) ||
          (rule.operator === '<' && num < rule.threshold) ||
          (rule.operator === '<=' && num <= rule.threshold) ||
          (rule.operator === '=' && num === rule.threshold)
        if (!match) return null
        return rule.color ? { fill: rule.color } : null
      }
      if (rule.color) text.push({ field, mapping })
      if (rule.backgroundColor) {
        background.push({
          field,
          mapping: (val: any) => {
            const num = Number(val)
            if (isNaN(num)) return null
            const match =
              (rule.operator === '>' && num > rule.threshold) ||
              (rule.operator === '>=' && num >= rule.threshold) ||
              (rule.operator === '<' && num < rule.threshold) ||
              (rule.operator === '<=' && num <= rule.threshold) ||
              (rule.operator === '=' && num === rule.threshold)
            return match ? { fill: rule.backgroundColor } : null
          }
        })
      }
    }
  }
  return { text, background }
}

watch(
  () => [props.rows, props.dimensions, props.metrics, props.tableType, props.styleConfig],
  () => render(),
  { deep: true }
)

onMounted(() => {
  render()
  if (containerRef.value) {
    resizeObserver = new ResizeObserver(() => {
      if (sheet && containerRef.value) {
        sheet.changeSheetSize(containerRef.value.clientWidth, containerRef.value.clientHeight)
        sheet.render(false)
      }
    })
    resizeObserver.observe(containerRef.value)
  }
})

onUnmounted(() => {
  resizeObserver?.disconnect()
  sheet?.destroy?.()
  sheet = null
})
</script>

<style scoped lang="scss">
.s2-renderer {
  width: 100%;
  height: 100%;
  min-height: 200px;
  overflow: hidden;
}
</style>
