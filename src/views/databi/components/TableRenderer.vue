<template>
  <div class="table-renderer" :class="{ 'table-renderer--dark': isDark }">
    <el-table
      v-if="rows.length > 0 || columns.length > 0"
      :data="displayRows"
      :height="height"
      :border="showBorder"
      :stripe="showStripe"
      :row-class-name="rowClassName"
      :cell-class-name="cellClassName"
      :header-cell-style="headerCellStyle"
      size="small"
      @sort-change="onSortChange"
    >
      <el-table-column
        v-for="(col, idx) in columns"
        :key="col.field + '-' + idx"
        :prop="col.field"
        :label="col.label"
        :min-width="col.width || 100"
        :fixed="col.fixed"
        :sortable="col.sortable !== false ? 'custom' : false"
        :align="col.align || (col.kind === 'metric' ? 'right' : 'left')"
      >
        <template #default="{ row }">
          <span
            :style="cellStyle(col, row[col.field])"
          >{{ formatValue(col, row[col.field]) }}</span>
        </template>
      </el-table-column>
      <template #empty>
        <el-empty description="暂无数据" :image-size="60" />
      </template>
    </el-table>
    <el-empty v-else description="请配置表格" :image-size="60" />
    <!-- 汇总行（固定底部） -->
    <div v-if="showSummary && summaryRow && columns.length > 0" class="summary-row">
      <div
        v-for="(col, idx) in columns"
        :key="'sum-' + idx"
        class="summary-cell"
        :style="{ width: (col.width || 100) + 'px', textAlign: col.align || (col.kind === 'metric' ? 'right' : 'left') }"
      >
        {{ idx === 0 ? '合计' : formatValue(col, summaryRow[col.field]) }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'DatabiTableRenderer' })

interface Column {
  field: string
  label: string
  kind?: 'dimension' | 'metric'
  width?: number
  align?: 'left' | 'center' | 'right'
  fixed?: boolean | 'left' | 'right'
  sortable?: boolean
  formatter?: string // 'number' | 'percent' | 'currency' | 'date'
  decimalPlaces?: number
  thousandSeparator?: boolean
  conditionalStyles?: ConditionalStyle[]
}

interface ConditionalStyle {
  operator: '>' | '>=' | '<' | '<=' | '=' | '!='
  threshold: number
  color?: string
  backgroundColor?: string
  bold?: boolean
}

const props = defineProps<{
  /** 表格类型：detail_table（明细）| pivot_table（透视）*/
  tableType: 'detail_table' | 'pivot_table'
  /** 原始列定义（按 chart.dimensions + chart.metrics 构造） */
  dimensions?: any[]
  metrics?: any[]
  /** 后端返回的 option（可选，兼容旧接口）或 tableData */
  option?: any
  tableData?: { columns?: Column[]; rows?: any[] } | null
  /** 样式配置 */
  styleConfig?: {
    showBorder?: boolean
    showStripe?: boolean
    showSummary?: boolean
    freezeFirstColumn?: boolean
    headerBgColor?: string
    headerTextColor?: string
    cellTextColor?: string
    conditionalStyles?: Record<string, ConditionalStyle[]>
  }
  height?: number | string
  isDark?: boolean
}>()

const showBorder = computed(() => props.styleConfig?.showBorder !== false)
const showStripe = computed(() => props.styleConfig?.showStripe !== false)
const showSummary = computed(() => props.styleConfig?.showSummary === true)

const sortState = ref<{ prop: string; order: 'asc' | 'desc' | null }>({
  prop: '',
  order: null
})

/** 从 option.dataset / option.series 里回退解析出 rows/columns */
const parseFromOption = (): { columns: Column[]; rows: any[] } => {
  const opt = props.option
  if (!opt) return { columns: [], rows: [] }
  // ECharts dataset.source: [[header...], [row1...], [row2...]]
  const src = opt?.dataset?.source
  if (Array.isArray(src) && src.length > 0) {
    const header = src[0]
    const cols: Column[] = header.map((h: any, i: number) => ({
      field: 'col_' + i,
      label: String(h),
      kind: i === 0 ? 'dimension' : 'metric'
    }))
    const rs = src.slice(1).map((r: any[]) => {
      const obj: Record<string, any> = {}
      r.forEach((v, i) => (obj['col_' + i] = v))
      return obj
    })
    return { columns: cols, rows: rs }
  }
  return { columns: [], rows: [] }
}

/** 维度/指标字段 → 列定义 */
const buildColumnsFromFields = (): Column[] => {
  const dims = props.dimensions || []
  const mets = props.metrics || []
  const dimCols: Column[] = dims.map((d: any) => ({
    field: d.alias || d.fieldId || d.fieldName || d.name,
    label: d.alias || d.fieldName || d.name,
    kind: 'dimension',
    sortable: true,
    fixed: props.styleConfig?.freezeFirstColumn ? 'left' : undefined
  }))
  const metCols: Column[] = mets.map((m: any) => ({
    field: m.alias || m.fieldId || m.fieldName || m.name,
    label: m.alias || m.fieldName || m.name,
    kind: 'metric',
    align: 'right',
    sortable: true,
    formatter: m.formatter || (m.aggregation === 'count' ? undefined : 'number'),
    decimalPlaces: m.decimalPlaces ?? 2,
    thousandSeparator: m.thousandSeparator !== false,
    conditionalStyles: props.styleConfig?.conditionalStyles?.[m.alias || m.fieldName || m.name]
  }))
  // 明细表：冻结首列
  if (props.tableType === 'detail_table' && dimCols.length > 0 && props.styleConfig?.freezeFirstColumn) {
    dimCols[0].fixed = 'left'
  }
  return [...dimCols, ...metCols]
}

/** 透视表：客户端 pivot 处理 */
const pivotTransform = (rawRows: any[]): { columns: Column[]; rows: any[] } => {
  const dims = props.dimensions || []
  const mets = props.metrics || []
  // 简化：约定前 N-1 个维度为行维度，最后一个维度为列维度
  if (dims.length < 2 || mets.length === 0) {
    return { columns: buildColumnsFromFields(), rows: rawRows }
  }
  const rowDims = dims.slice(0, -1)
  const colDim = dims[dims.length - 1]
  const rowDimFields = rowDims.map((d: any) => d.alias || d.fieldId || d.fieldName || d.name)
  const colDimField = colDim.alias || colDim.fieldId || colDim.fieldName || colDim.name
  const metricFields = mets.map((m: any) => ({
    field: m.alias || m.fieldId || m.fieldName || m.name,
    label: m.alias || m.fieldName || m.name
  }))

  // 收集所有列维度值
  const colValues = Array.from(new Set(rawRows.map((r) => r[colDimField]))).sort()
  // 按行维度分组
  const grouped = new Map<string, any>()
  for (const row of rawRows) {
    const key = rowDimFields.map((f) => row[f]).join('||')
    if (!grouped.has(key)) {
      const base: Record<string, any> = {}
      rowDimFields.forEach((f) => (base[f] = row[f]))
      grouped.set(key, base)
    }
    const g = grouped.get(key)
    for (const m of metricFields) {
      const compoundField = `${String(row[colDimField])}__${m.field}`
      g[compoundField] = row[m.field]
    }
  }

  // 构造列
  const columns: Column[] = rowDims.map((d: any, idx: number) => ({
    field: d.alias || d.fieldId || d.fieldName || d.name,
    label: d.alias || d.fieldName || d.name,
    kind: 'dimension',
    fixed: idx === 0 && props.styleConfig?.freezeFirstColumn ? 'left' : undefined,
    sortable: true
  }))
  for (const cv of colValues) {
    for (const m of metricFields) {
      columns.push({
        field: `${String(cv)}__${m.field}`,
        label: metricFields.length === 1 ? String(cv) : `${String(cv)} - ${m.label}`,
        kind: 'metric',
        align: 'right',
        sortable: true
      })
    }
  }
  return { columns, rows: Array.from(grouped.values()) }
}

/** 统一解析数据源 */
const parsed = computed(() => {
  const td = props.tableData
  if (td && Array.isArray(td.rows) && td.rows.length >= 0) {
    const cols = Array.isArray(td.columns) && td.columns.length > 0
      ? td.columns
      : buildColumnsFromFields()
    if (props.tableType === 'pivot_table') {
      return pivotTransform(td.rows)
    }
    return { columns: cols, rows: td.rows }
  }
  // 尝试从 option 反推
  return parseFromOption()
})

const columns = computed<Column[]>(() => parsed.value.columns)
const rows = computed<any[]>(() => parsed.value.rows)

/** 排序后行 */
const displayRows = computed(() => {
  const list = [...rows.value]
  const { prop, order } = sortState.value
  if (prop && order) {
    list.sort((a, b) => {
      const va = a[prop]
      const vb = b[prop]
      if (va == null) return 1
      if (vb == null) return -1
      if (typeof va === 'number' && typeof vb === 'number') {
        return order === 'asc' ? va - vb : vb - va
      }
      return order === 'asc'
        ? String(va).localeCompare(String(vb))
        : String(vb).localeCompare(String(va))
    })
  }
  return list
})

const onSortChange = ({ prop, order }: any) => {
  sortState.value = {
    prop: prop || '',
    order: order === 'ascending' ? 'asc' : order === 'descending' ? 'desc' : null
  }
}

/** 合计行：只对 metric 列求和 */
const summaryRow = computed<any>(() => {
  if (!showSummary.value) return null
  const sum: Record<string, number> = {}
  for (const col of columns.value) {
    if (col.kind !== 'metric') continue
    let total = 0
    for (const r of rows.value) {
      const v = Number(r[col.field])
      if (!isNaN(v)) total += v
    }
    sum[col.field] = total
  }
  return sum
})

/** 数字格式化 */
const formatValue = (col: Column, val: any): string => {
  if (val == null || val === '') return ''
  if (col.kind !== 'metric') return String(val)
  const num = Number(val)
  if (isNaN(num)) return String(val)
  const decimals = col.decimalPlaces ?? 2
  let out: string
  if (col.formatter === 'percent') {
    out = (num * 100).toFixed(decimals) + '%'
  } else if (col.formatter === 'currency') {
    out = '￥' + num.toFixed(decimals)
  } else {
    out = num.toFixed(decimals)
  }
  if (col.thousandSeparator !== false) {
    const [intPart, decPart] = out.replace(/[^-\d.]/g, '').split('.')
    const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
    out = out.replace(/[-\d,]+(?:\.\d+)?/, grouped + (decPart ? '.' + decPart : ''))
  }
  return out
}

/** 条件样式 */
const cellStyle = (col: Column, val: any): Record<string, string> => {
  if (!col.conditionalStyles || col.conditionalStyles.length === 0) return {}
  const num = Number(val)
  if (isNaN(num)) return {}
  for (const rule of col.conditionalStyles) {
    const match =
      (rule.operator === '>' && num > rule.threshold) ||
      (rule.operator === '>=' && num >= rule.threshold) ||
      (rule.operator === '<' && num < rule.threshold) ||
      (rule.operator === '<=' && num <= rule.threshold) ||
      (rule.operator === '=' && num === rule.threshold) ||
      (rule.operator === '!=' && num !== rule.threshold)
    if (match) {
      const st: Record<string, string> = {}
      if (rule.color) st.color = rule.color
      if (rule.backgroundColor) st.backgroundColor = rule.backgroundColor
      if (rule.bold) st.fontWeight = 'bold'
      return st
    }
  }
  return {}
}

const rowClassName = ({ rowIndex }: any) => (rowIndex % 2 === 0 ? 'row-even' : 'row-odd')
const cellClassName = ({ column }: any) => (column?.property?.startsWith('col_') ? 'cell-generic' : '')
const headerCellStyle = computed(() => {
  const s = props.styleConfig || {}
  const style: Record<string, string> = {}
  if (s.headerBgColor) style.backgroundColor = s.headerBgColor
  if (s.headerTextColor) style.color = s.headerTextColor
  style.fontWeight = '600'
  return style
})
</script>

<style scoped lang="scss">
.table-renderer {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;

  :deep(.el-table) {
    flex: 1;
    min-height: 0;
  }

  :deep(.el-table .cell) {
    word-break: break-word;
  }

  &--dark {
    :deep(.el-table) {
      --el-table-bg-color: #1e1e2e;
      --el-table-tr-bg-color: #1e1e2e;
      --el-table-header-bg-color: #2b2b3c;
      --el-table-text-color: #e0e0e0;
      --el-table-header-text-color: #f0f0f0;
      --el-table-border-color: #3a3a4a;
    }
  }
}

.summary-row {
  display: flex;
  border-top: 2px solid var(--el-border-color);
  background: var(--el-fill-color-light);
  font-weight: 600;
  flex-shrink: 0;
}

.summary-cell {
  padding: 6px 10px;
  font-size: 13px;
  flex-shrink: 0;
  box-sizing: border-box;
  border-right: 1px solid var(--el-border-color-lighter);
}
</style>
