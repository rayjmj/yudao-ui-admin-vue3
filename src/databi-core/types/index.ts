/**
 * DataBI 核心类型定义
 * 所有 Dashboard / Screen 共享的类型均在此文件定义，禁止使用 Record<string, any>
 */

// ─── 基础通用 ─────────────────────────────────────────────────────────────────

export type WidgetCategory = 'chart' | 'filter' | 'media' | 'layout' | 'decoration' | 'screen-only'

export type DashboardWidgetType =
  | 'chart' | 'chart-table' | 'chart-card' | 'chart-map'
  | 'filter' | 'filter-input' | 'filter-date' | 'filter-number'
  | 'text' | 'text-marquee' | 'rich-text'
  | 'image' | 'video' | 'iframe'
  | 'tab' | 'canvas-board'
  | 'decoration' | 'decoration-divider'

export type ScreenComponentType =
  | DashboardWidgetType
  | 'time-clock' | 'shape' | 'icon' | 'stream-media'

export type AnyWidgetType = DashboardWidgetType | ScreenComponentType

// ─── 位置/尺寸 ─────────────────────────────────────────────────────────────────

/** 仪表盘 CSS Grid 位置（1-based 列/行） */
export interface GridPosition {
  x: number   // grid-column-start
  y: number   // grid-row-start
  w: number   // column span
  h: number   // row span
}

/** 大屏像素绝对位置 */
export interface PixelPosition {
  x: number        // left px
  y: number        // top px
  w: number        // width px
  h: number        // height px
  z: number        // z-index
  rotation?: number // deg, 仅大屏支持
}

// ─── 数据集相关 ────────────────────────────────────────────────────────────────

export type FieldType = 'dimension' | 'metric'
export type AggFunction = 'SUM' | 'COUNT' | 'COUNT_DISTINCT' | 'AVG' | 'MAX' | 'MIN' | 'NONE'
export type SortOrder = 'ASC' | 'DESC'
export type FilterOperator = '=' | '!=' | '>' | '>=' | '<' | '<=' | 'IN' | 'NOT_IN' | 'LIKE' | 'IS_NULL' | 'IS_NOT_NULL' | 'BETWEEN'

export interface DatasetField {
  name: string
  label: string
  type: FieldType
  dataType: 'string' | 'number' | 'date' | 'boolean'
  format?: string
}

export interface DimensionConfig {
  field: string
  label?: string
  format?: string         // 日期格式化
}

export interface MetricConfig {
  field: string
  label?: string
  agg: AggFunction
  format?: string         // 数值格式化，如 '#,###.##'
  decimals?: number
  unit?: string
  prefix?: string
}

export interface FilterConfig {
  field: string
  operator: FilterOperator
  value?: any
  valueEnd?: any          // BETWEEN 用
  dataType?: string
}

export interface SortConfig {
  field: string
  order: SortOrder
}

export interface ChartConfig {
  datasetId?: number
  chartType: string
  dimensions: DimensionConfig[]
  metrics: MetricConfig[]
  filters: FilterConfig[]
  sort: SortConfig[]
  limit?: number
  customSql?: string
}

// ─── 样式配置 ──────────────────────────────────────────────────────────────────

export interface JumpConfig {
  enabled: boolean
  url: string
  openMode: '_blank' | '_self'
  params: Record<string, string>   // 参数名 -> 字段名映射
}

export interface ConditionalStyle {
  id: string
  field: string
  operator: FilterOperator
  value: any
  color: string
  bgColor?: string
  bold?: boolean
}

export interface RefLine {
  type: 'fixed' | 'average' | 'max' | 'min'
  value?: number
  label: string
  color: string
  style: 'solid' | 'dashed' | 'dotted'
}

export interface StyleConfig {
  // 容器样式
  bgColor?: string
  bgImage?: string
  bgOpacity?: number
  borderRadius?: number
  padding?: number
  borderColor?: string
  borderWidth?: number
  borderStyle?: 'solid' | 'dashed' | 'dotted' | 'none'
  shadow?: string

  // 图表通用
  colorScheme?: string
  chartColors?: string[]
  titleShow?: boolean
  titleText?: string
  titleFontSize?: number
  titleColor?: string
  titleAlign?: 'left' | 'center' | 'right'
  legendShow?: boolean
  legendPosition?: 'top' | 'bottom' | 'left' | 'right'
  tooltipShow?: boolean
  datazoom?: boolean
  nullHandling?: 'zero' | 'ignore' | 'show'
  thousandSep?: boolean
  decimals?: number

  // 联动
  enableLinkage?: boolean
  linkageDimension?: string

  // 钻取
  enableDrill?: boolean
  drillFields?: string[]

  // 跳转
  jumpConfig?: JumpConfig

  // 数据刷新
  refreshInterval?: number      // 秒，0=不刷新

  // 条件样式
  conditionalStyles?: ConditionalStyle[]
  refLines?: RefLine[]

  // 表格专属
  tableScroll?: boolean
  tablePageSize?: number
  tableBorderColor?: string
  tableHeaderBgColor?: string
  tableHeaderColor?: string
  tableStripe?: boolean

  // 指标卡专属
  indicatorFontSize?: number
  indicatorSubFontSize?: number
  indicatorCompareField?: string
  indicatorCompareMode?: 'ratio' | 'diff'
}

// ─── 动画配置（大屏专属）────────────────────────────────────────────────────────

export type AnimationEnterType =
  | 'none'
  | 'fadeIn' | 'fadeInUp' | 'fadeInDown' | 'fadeInLeft' | 'fadeInRight'
  | 'slideInLeft' | 'slideInRight' | 'slideInUp' | 'slideInDown'
  | 'zoomIn' | 'zoomInUp' | 'zoomInDown'
  | 'bounceIn' | 'bounceInUp' | 'bounceInDown'
  | 'rotateIn' | 'flipInX' | 'flipInY'

export type AnimationLoopType = 'none' | 'loop' | 'alternate'

export interface AnimationConfig {
  enterType: AnimationEnterType
  enterDuration: number    // ms
  enterDelay: number       // ms
  loopType: AnimationLoopType
  loopInterval?: number    // ms，loop 时的间隔
}

export function defaultAnimation(): AnimationConfig {
  return { enterType: 'none', enterDuration: 500, enterDelay: 0, loopType: 'none' }
}

// ─── 组件 extra 配置（各类型特有字段）────────────────────────────────────────────

export interface FilterExtra {
  filterBindField?: string     // 绑定到哪个字段名
  filterLabel?: string
  filterDefaultValue?: any
  filterOptions?: { label: string; value: any }[]  // 静态选项
  filterDatasetId?: number     // 动态选项来源
  filterValueField?: string
  filterLabelField?: string
  filterMultiple?: boolean
  placeholder?: string
}

export interface TextExtra {
  content: string
  fontSize?: number
  fontColor?: string
  fontWeight?: string
  textAlign?: string
  lineHeight?: number
  letterSpacing?: number
  marquee?: boolean
  speed?: number
}

export interface ImageExtra {
  url?: string
  fit?: 'cover' | 'contain' | 'fill' | 'none'
  link?: string
}

export interface VideoExtra {
  url?: string
  autoplay?: boolean
  loop?: boolean
  muted?: boolean
  controls?: boolean
}

export interface IframeExtra {
  url?: string
}

export interface TabExtra {
  tabs: { key: string; label: string }[]
  activeKey?: string
}

export interface DecorationExtra {
  decorationType?: string
}

export interface CardBgExtra {
  title?: string
  radius?: number
  bgColor?: string
  borderColor?: string
  borderWidth?: number
  shadow?: string
}

export interface TimeClockExtra {
  format?: string           // 如 'HH:mm:ss'
  showDate?: boolean
  fontColor?: string
  fontSize?: number
  fontWeight?: string
}

export interface ShapeExtra {
  shapeType?: 'rect' | 'circle' | 'triangle' | 'ellipse' | 'rhombus' | 'pentagon' | 'hexagon'
  fillColor?: string
  strokeColor?: string
  strokeWidth?: number
}

export interface IconExtra {
  iconName?: string
  iconColor?: string
  iconSize?: number
}

export type WidgetExtra =
  | FilterExtra | TextExtra | ImageExtra | VideoExtra | IframeExtra
  | TabExtra | DecorationExtra | CardBgExtra | TimeClockExtra
  | ShapeExtra | IconExtra | Record<string, unknown>

// ─── Dashboard Widget ──────────────────────────────────────────────────────────

export interface DashboardWidget {
  id: string                          // 前端 uuid
  type: DashboardWidgetType
  title: string
  grid: GridPosition
  chartId?: number                    // 引用已保存的图表
  chartConfig?: ChartConfig           // 内联图表配置（与 chartId 二选一）
  style: StyleConfig
  extra: WidgetExtra
  locked?: boolean
  hidden?: boolean
  sort?: number
}

export function defaultDashboardWidget(type: DashboardWidgetType, id: string): DashboardWidget {
  return {
    id,
    type,
    title: '',
    grid: { x: 1, y: 1, w: 6, h: 4 },
    style: {},
    extra: {}
  }
}

// ─── Screen Component ──────────────────────────────────────────────────────────

export interface ScreenComponent {
  id: string
  type: ScreenComponentType
  title: string
  pixel: PixelPosition
  chartId?: number
  chartConfig?: ChartConfig
  style: StyleConfig
  animation: AnimationConfig
  extra: WidgetExtra
  locked?: boolean
  hidden?: boolean
  groupId?: string
  sort?: number
}

export function defaultScreenComponent(type: ScreenComponentType, id: string): ScreenComponent {
  return {
    id,
    type,
    title: '',
    pixel: { x: 100, y: 100, w: 300, h: 200, z: 1 },
    style: {},
    animation: defaultAnimation(),
    extra: {}
  }
}

// ─── Dashboard 全局配置 ─────────────────────────────────────────────────────────

export interface LayoutConfig {
  cols: number        // 默认 24
  rowHeight: number   // 默认 30px
  gap: number         // 默认 8px
}

export interface GlobalStyle {
  theme?: 'light' | 'dark' | 'auto'
  colorScheme?: string
  chartBgColor?: string
  chartBorder?: boolean
  chartBorderColor?: string
  chartRadius?: number
  chartPadding?: number
  shadow?: string
  titleShow?: boolean
  titleFontSize?: number
  titleColor?: string
  thousandSep?: boolean
  decimals?: number
  watermark?: boolean
  watermarkContent?: string
  watermarkOpacity?: number
  watermarkFontSize?: number
  watermarkColor?: string
  watermarkAngle?: number
}

// ─── Screen 画布配置 ────────────────────────────────────────────────────────────

export type BackgroundType = 'color' | 'image' | 'gradient'
export type ScaleMode = 'contain' | 'cover' | 'fill' | 'width' | 'height' | 'none'

export interface BackgroundConfig {
  type: BackgroundType
  color?: string
  image?: string
  gradient?: string
}

// ─── 联动/筛选事件 ──────────────────────────────────────────────────────────────

export interface LinkageEvent {
  sourceId: string            // 触发联动的 widget id
  field: string               // 被点击的维度字段
  value: any                  // 被点击的值
}

export interface GlobalFilterValue {
  filterId: string            // filter widget id
  field: string
  operator: FilterOperator
  value: any
  valueEnd?: any
}

// ─── API VO 映射 ────────────────────────────────────────────────────────────────
// 前端内存中使用 DashboardWidget/ScreenComponent
// 保存时转换为 API VO（DashboardWidgetVO / ScreenComponentVO）

export interface DashboardWidgetVO {
  id?: number
  dashboardId: number
  widgetType: string
  chartId?: number
  title?: string
  gridX: number
  gridY: number
  gridW: number
  gridH: number
  config?: string       // JSON: extra
  styleConfig?: string  // JSON: style + chartConfig
  ordinal?: number
}

export interface ScreenComponentVO {
  id?: number
  screenId: number
  componentType: string
  chartId?: number
  title?: string
  posX: number
  posY: number
  width: number
  height: number
  rotation?: number
  zIndex?: number
  groupId?: string
  locked?: boolean
  hidden?: boolean
  config?: string        // JSON: extra
  styleConfig?: string   // JSON: style + chartConfig
  animationConfig?: string // JSON: animation
  ordinal?: number
}

// ─── 图表渲染数据 ────────────────────────────────────────────────────────────────

export interface ChartRawData {
  columns: string[]
  rows: Record<string, any>[]
  total?: number
}

// ─── Undo/Redo ────────────────────────────────────────────────────────────────

export type OperationType = 'add' | 'remove' | 'update' | 'move' | 'reorder' | 'batch'

export interface DesignerOperation {
  type: OperationType
  ids: string[]
  before: any
  after: any
}
