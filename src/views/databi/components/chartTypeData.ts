/**
 * Shared chart type definitions, SVG thumbnails, and helpers.
 * Used by InlineChartEditor, WidgetConfigPanel, and PropertyPanel.
 */

// ─── SVG thumbnails ──────────────────────────────────────────────────────────
export const thumbs: Record<string, string> = {
  column: `<svg viewBox="0 0 48 36"><rect x="4" y="16" width="8" height="16" rx="1" fill="#5470c6"/><rect x="14" y="8" width="8" height="24" rx="1" fill="#91cc75"/><rect x="24" y="20" width="8" height="12" rx="1" fill="#fac858"/><rect x="34" y="12" width="8" height="20" rx="1" fill="#ee6666"/></svg>`,
  bar: `<svg viewBox="0 0 48 36"><rect x="4" y="4" width="28" height="6" rx="1" fill="#5470c6"/><rect x="4" y="13" width="36" height="6" rx="1" fill="#91cc75"/><rect x="4" y="22" width="20" height="6" rx="1" fill="#fac858"/><rect x="4" y="31" width="32" height="6" rx="1" fill="#ee6666"/></svg>`,
  stacked_column: `<svg viewBox="0 0 48 36"><rect x="6" y="18" width="10" height="14" rx="1" fill="#5470c6"/><rect x="6" y="8" width="10" height="10" rx="0" fill="#91cc75"/><rect x="20" y="14" width="10" height="18" rx="1" fill="#5470c6"/><rect x="20" y="6" width="10" height="8" rx="0" fill="#91cc75"/><rect x="34" y="20" width="10" height="12" rx="1" fill="#5470c6"/><rect x="34" y="12" width="10" height="8" rx="0" fill="#91cc75"/></svg>`,
  stacked_bar: `<svg viewBox="0 0 48 36"><rect x="4" y="4" width="20" height="7" rx="1" fill="#5470c6"/><rect x="24" y="4" width="14" height="7" fill="#91cc75"/><rect x="4" y="14" width="28" height="7" rx="1" fill="#5470c6"/><rect x="32" y="14" width="8" height="7" fill="#91cc75"/><rect x="4" y="24" width="16" height="7" rx="1" fill="#5470c6"/><rect x="20" y="24" width="12" height="7" fill="#91cc75"/></svg>`,
  percent_bar: `<svg viewBox="0 0 48 36"><rect x="4" y="4" width="40" height="7" rx="1" fill="#91cc75"/><rect x="4" y="4" width="24" height="7" rx="1" fill="#5470c6"/><rect x="4" y="14" width="40" height="7" rx="1" fill="#91cc75"/><rect x="4" y="14" width="32" height="7" rx="1" fill="#5470c6"/><rect x="4" y="24" width="40" height="7" rx="1" fill="#91cc75"/><rect x="4" y="24" width="16" height="7" rx="1" fill="#5470c6"/></svg>`,
  waterfall: `<svg viewBox="0 0 48 36"><rect x="4" y="6" width="8" height="26" rx="1" fill="#5470c6"/><rect x="14" y="6" width="8" height="12" rx="1" fill="#91cc75"/><rect x="24" y="14" width="8" height="10" rx="1" fill="#ee6666"/><rect x="34" y="10" width="8" height="22" rx="1" fill="#5470c6"/></svg>`,
  line: `<svg viewBox="0 0 48 36"><polyline points="4,28 12,18 20,22 28,10 36,14 44,6" fill="none" stroke="#5470c6" stroke-width="2" stroke-linejoin="round"/><circle cx="28" cy="10" r="2" fill="#5470c6"/></svg>`,
  area: `<svg viewBox="0 0 48 36"><polygon points="4,32 4,28 12,18 20,22 28,10 36,14 44,6 44,32" fill="#5470c6" opacity="0.3"/><polyline points="4,28 12,18 20,22 28,10 36,14 44,6" fill="none" stroke="#5470c6" stroke-width="2" stroke-linejoin="round"/></svg>`,
  stacked_line: `<svg viewBox="0 0 48 36"><polyline points="4,26 12,18 20,22 28,12 36,16 44,8" fill="none" stroke="#5470c6" stroke-width="2" stroke-linejoin="round"/><polyline points="4,30 12,24 20,28 28,20 36,22 44,16" fill="none" stroke="#91cc75" stroke-width="2" stroke-linejoin="round"/></svg>`,
  stacked_area: `<svg viewBox="0 0 48 36"><polygon points="4,32 4,26 12,18 20,22 28,12 36,16 44,8 44,32" fill="#5470c6" opacity="0.25"/><polygon points="4,32 4,30 12,24 20,28 28,20 36,22 44,16 44,32" fill="#91cc75" opacity="0.25"/><polyline points="4,26 12,18 20,22 28,12 36,16 44,8" fill="none" stroke="#5470c6" stroke-width="1.5"/><polyline points="4,30 12,24 20,28 28,20 36,22 44,16" fill="none" stroke="#91cc75" stroke-width="1.5"/></svg>`,
  percent_area: `<svg viewBox="0 0 48 36"><polygon points="4,32 4,10 12,12 20,8 28,14 36,10 44,12 44,32" fill="#91cc75" opacity="0.3"/><polygon points="4,32 4,22 12,20 20,24 28,22 36,18 44,20 44,32" fill="#5470c6" opacity="0.4"/></svg>`,
  pie: `<svg viewBox="0 0 48 36"><circle cx="24" cy="18" r="14" fill="#fac858"/><path d="M24,18 L24,4 A14,14 0 0,1 37,24 Z" fill="#5470c6"/><path d="M24,18 L37,24 A14,14 0 0,1 14,28 Z" fill="#91cc75"/></svg>`,
  doughnut: `<svg viewBox="0 0 48 36"><circle cx="24" cy="18" r="14" fill="none" stroke="#fac858" stroke-width="6"/><path d="M24,18 L24,4 A14,14 0 0,1 37,24 Z" fill="none" stroke="#5470c6" stroke-width="6" stroke-dasharray="30 100"/><circle cx="24" cy="18" r="8" fill="white"/></svg>`,
  nightingale_rose: `<svg viewBox="0 0 48 36"><path d="M24,18 L24,4 A14,14 0 0,1 37,24 Z" fill="#5470c6" opacity="0.8"/><path d="M24,18 L37,24 A14,14 0 0,1 14,28 Z" fill="#91cc75" opacity="0.8" transform="scale(0.8) translate(4.8,3.6)"/><path d="M24,18 L14,28 A14,14 0 0,1 24,4 Z" fill="#fac858" opacity="0.8" transform="scale(0.65) translate(12.6,9.4)"/></svg>`,
  metric_card: `<svg viewBox="0 0 48 36"><text x="24" y="22" text-anchor="middle" font-size="16" font-weight="bold" fill="#5470c6">123</text><rect x="8" y="28" width="32" height="2" rx="1" fill="#91cc75"/></svg>`,
  gauge: `<svg viewBox="0 0 48 36"><path d="M8,28 A16,16 0 0,1 40,28" fill="none" stroke="#e8e8e8" stroke-width="4" stroke-linecap="round"/><path d="M8,28 A16,16 0 0,1 34,12" fill="none" stroke="#5470c6" stroke-width="4" stroke-linecap="round"/><circle cx="24" cy="28" r="2" fill="#333"/></svg>`,
  liquid_fill: `<svg viewBox="0 0 48 36"><circle cx="24" cy="18" r="14" fill="none" stroke="#5470c6" stroke-width="1.5" opacity="0.4"/><path d="M10,22 Q17,18 24,22 Q31,26 38,22 L38,32 A14,14 0 0,1 10,32 Z" fill="#5470c6" opacity="0.4"/><path d="M10,24 Q17,20 24,24 Q31,28 38,24 L38,32 A14,14 0 0,1 10,32 Z" fill="#5470c6" opacity="0.6"/></svg>`,
  progress_bar: `<svg viewBox="0 0 48 36"><rect x="4" y="14" width="40" height="8" rx="4" fill="#e8e8e8"/><rect x="4" y="14" width="28" height="8" rx="4" fill="#5470c6"/><text x="34" y="20" font-size="7" fill="#333">70%</text></svg>`,
  detail_table: `<svg viewBox="0 0 48 36"><rect x="4" y="4" width="40" height="6" rx="1" fill="#5470c6" opacity="0.8"/><line x1="4" y1="14" x2="44" y2="14" stroke="#ddd" stroke-width="0.5"/><line x1="4" y1="20" x2="44" y2="20" stroke="#ddd" stroke-width="0.5"/><line x1="4" y1="26" x2="44" y2="26" stroke="#ddd" stroke-width="0.5"/><line x1="4" y1="32" x2="44" y2="32" stroke="#ddd" stroke-width="0.5"/><line x1="18" y1="4" x2="18" y2="32" stroke="#ddd" stroke-width="0.5"/><line x1="32" y1="4" x2="32" y2="32" stroke="#ddd" stroke-width="0.5"/></svg>`,
  pivot_table: `<svg viewBox="0 0 48 36"><rect x="4" y="4" width="12" height="28" rx="1" fill="#5470c6" opacity="0.15"/><rect x="4" y="4" width="40" height="6" rx="1" fill="#5470c6" opacity="0.8"/><line x1="4" y1="14" x2="44" y2="14" stroke="#ddd" stroke-width="0.5"/><line x1="4" y1="20" x2="44" y2="20" stroke="#ddd" stroke-width="0.5"/><line x1="4" y1="26" x2="44" y2="26" stroke="#ddd" stroke-width="0.5"/><line x1="16" y1="4" x2="16" y2="32" stroke="#ddd" stroke-width="0.5"/><line x1="30" y1="10" x2="30" y2="32" stroke="#ddd" stroke-width="0.5"/></svg>`,
  scatter: `<svg viewBox="0 0 48 36"><circle cx="10" cy="24" r="2.5" fill="#5470c6" opacity="0.7"/><circle cx="18" cy="14" r="2.5" fill="#5470c6" opacity="0.7"/><circle cx="24" cy="20" r="2.5" fill="#5470c6" opacity="0.7"/><circle cx="30" cy="10" r="2.5" fill="#5470c6" opacity="0.7"/><circle cx="36" cy="16" r="2.5" fill="#5470c6" opacity="0.7"/><circle cx="14" cy="18" r="2.5" fill="#91cc75" opacity="0.7"/><circle cx="28" cy="26" r="2.5" fill="#91cc75" opacity="0.7"/><circle cx="40" cy="8" r="2.5" fill="#91cc75" opacity="0.7"/></svg>`,
  bubble: `<svg viewBox="0 0 48 36"><circle cx="12" cy="22" r="5" fill="#5470c6" opacity="0.5"/><circle cx="24" cy="14" r="7" fill="#91cc75" opacity="0.5"/><circle cx="36" cy="20" r="4" fill="#fac858" opacity="0.5"/><circle cx="18" cy="10" r="3" fill="#ee6666" opacity="0.5"/><circle cx="38" cy="10" r="3.5" fill="#5470c6" opacity="0.5"/></svg>`,
  heatmap: `<svg viewBox="0 0 48 36"><rect x="4" y="4" width="8" height="8" fill="#5470c6" opacity="0.3"/><rect x="13" y="4" width="8" height="8" fill="#5470c6" opacity="0.7"/><rect x="22" y="4" width="8" height="8" fill="#5470c6" opacity="0.5"/><rect x="31" y="4" width="8" height="8" fill="#5470c6" opacity="0.9"/><rect x="4" y="14" width="8" height="8" fill="#5470c6" opacity="0.8"/><rect x="13" y="14" width="8" height="8" fill="#5470c6" opacity="0.2"/><rect x="22" y="14" width="8" height="8" fill="#5470c6" opacity="0.6"/><rect x="31" y="14" width="8" height="8" fill="#5470c6" opacity="0.4"/><rect x="4" y="24" width="8" height="8" fill="#5470c6" opacity="0.5"/><rect x="13" y="24" width="8" height="8" fill="#5470c6" opacity="0.9"/><rect x="22" y="24" width="8" height="8" fill="#5470c6" opacity="0.3"/><rect x="31" y="24" width="8" height="8" fill="#5470c6" opacity="0.7"/></svg>`,
  treemap: `<svg viewBox="0 0 48 36"><rect x="4" y="4" width="20" height="18" fill="#5470c6" rx="1"/><rect x="26" y="4" width="18" height="10" fill="#91cc75" rx="1"/><rect x="26" y="16" width="18" height="6" fill="#fac858" rx="1"/><rect x="4" y="24" width="12" height="8" fill="#ee6666" rx="1"/><rect x="18" y="24" width="14" height="8" fill="#73c0de" rx="1"/><rect x="34" y="24" width="10" height="8" fill="#3ba272" rx="1"/></svg>`,
  sunburst: `<svg viewBox="0 0 48 36"><circle cx="24" cy="18" r="5" fill="#5470c6"/><path d="M24,18 m-10,0 a10,10 0 0,1 10,-10 l0,5 a5,5 0 0,0 -5,5 Z" fill="#91cc75" opacity="0.7"/><path d="M24,18 m0,-10 a10,10 0 0,1 10,10 l-5,0 a5,5 0 0,0 -5,-5 Z" fill="#fac858" opacity="0.7"/><path d="M24,18 m10,0 a10,10 0 0,1 -10,10 l0,-5 a5,5 0 0,0 5,-5 Z" fill="#ee6666" opacity="0.7"/></svg>`,
  china_map: `<svg viewBox="0 0 48 36"><path d="M18,6 L24,4 L30,6 L34,5 L38,8 L40,14 L42,18 L40,22 L36,24 L34,28 L30,30 L26,32 L22,30 L18,28 L16,24 L12,22 L10,18 L8,14 L10,10 L14,8 Z" fill="#5470c6" opacity="0.5" stroke="#5470c6" stroke-width="1"/></svg>`,
  province_map: `<svg viewBox="0 0 48 36"><path d="M14,8 L20,6 L28,8 L34,10 L36,16 L34,22 L30,26 L24,28 L18,26 L12,22 L10,16 L12,12 Z" fill="#91cc75" opacity="0.5" stroke="#91cc75" stroke-width="1"/></svg>`,
  flow_map: `<svg viewBox="0 0 48 36"><circle cx="12" cy="18" r="4" fill="#5470c6" opacity="0.6"/><circle cx="36" cy="12" r="3" fill="#ee6666" opacity="0.6"/><circle cx="34" cy="28" r="3.5" fill="#91cc75" opacity="0.6"/><path d="M16,17 Q24,10 33,12" fill="none" stroke="#5470c6" stroke-width="1.5"/><path d="M15,20 Q24,28 31,27" fill="none" stroke="#5470c6" stroke-width="1" opacity="0.5"/></svg>`,
  radar: `<svg viewBox="0 0 48 36"><polygon points="24,6 38,14 34,30 14,30 10,14" fill="none" stroke="#ddd" stroke-width="0.5"/><polygon points="24,10 34,16 31,27 17,27 14,16" fill="#5470c6" opacity="0.3" stroke="#5470c6" stroke-width="1.5"/></svg>`,
  funnel: `<svg viewBox="0 0 48 36"><rect x="4" y="4" width="40" height="7" rx="1" fill="#5470c6"/><rect x="10" y="13" width="28" height="7" rx="1" fill="#91cc75"/><rect x="16" y="22" width="16" height="7" rx="1" fill="#fac858"/><rect x="20" y="31" width="8" height="5" rx="1" fill="#ee6666"/></svg>`,
  sankey: `<svg viewBox="0 0 48 36"><path d="M4,6 L4,14 C20,14 20,4 36,4 L36,10 C20,10 20,16 4,16 Z" fill="#5470c6" opacity="0.5"/><path d="M4,18 L4,26 C20,26 20,16 36,16 L36,22 C20,22 20,28 4,28 Z" fill="#91cc75" opacity="0.5"/><rect x="36" y="4" width="6" height="8" fill="#5470c6" rx="1"/><rect x="36" y="16" width="6" height="6" fill="#91cc75" rx="1"/><rect x="36" y="24" width="6" height="8" fill="#fac858" rx="1"/></svg>`,
  wordcloud: `<svg viewBox="0 0 48 36"><text x="6" y="14" font-size="8" fill="#5470c6" font-weight="bold">Data</text><text x="28" y="12" font-size="6" fill="#91cc75">BI</text><text x="8" y="24" font-size="5" fill="#ee6666">Chart</text><text x="24" y="22" font-size="9" fill="#fac858" font-weight="bold">分析</text><text x="16" y="32" font-size="6" fill="#73c0de">可视化</text></svg>`,
  boxplot: `<svg viewBox="0 0 48 36"><line x1="24" y1="4" x2="24" y2="10" stroke="#5470c6" stroke-width="1.5"/><rect x="16" y="10" width="16" height="16" fill="#5470c6" opacity="0.3" stroke="#5470c6" stroke-width="1.5" rx="1"/><line x1="16" y1="18" x2="32" y2="18" stroke="#5470c6" stroke-width="2"/><line x1="24" y1="26" x2="24" y2="32" stroke="#5470c6" stroke-width="1.5"/></svg>`,
  dual_axis: `<svg viewBox="0 0 48 36"><rect x="6" y="18" width="8" height="14" rx="1" fill="#5470c6" opacity="0.6"/><rect x="20" y="10" width="8" height="22" rx="1" fill="#5470c6" opacity="0.6"/><rect x="34" y="14" width="8" height="18" rx="1" fill="#5470c6" opacity="0.6"/><polyline points="10,16 24,8 38,12" fill="none" stroke="#ee6666" stroke-width="2" stroke-linejoin="round"/><circle cx="10" cy="16" r="2" fill="#ee6666"/><circle cx="24" cy="8" r="2" fill="#ee6666"/><circle cx="38" cy="12" r="2" fill="#ee6666"/></svg>`,
  kline: `<svg viewBox="0 0 48 36"><line x1="8" y1="8" x2="8" y2="28" stroke="#ee6666" stroke-width="1"/><rect x="5" y="12" width="6" height="10" fill="#ee6666"/><line x1="18" y1="6" x2="18" y2="26" stroke="#91cc75" stroke-width="1"/><rect x="15" y="10" width="6" height="12" fill="#91cc75"/><line x1="28" y1="10" x2="28" y2="30" stroke="#ee6666" stroke-width="1"/><rect x="25" y="14" width="6" height="8" fill="#ee6666"/><line x1="38" y1="4" x2="38" y2="24" stroke="#91cc75" stroke-width="1"/><rect x="35" y="8" width="6" height="10" fill="#91cc75"/></svg>`,
}

// ─── Chart categories ────────────────────────────────────────────────────────
export interface ChartTypeItem {
  value: string
  label: string
  thumb?: string
}

export interface ChartCategory {
  key: string
  name: string
  types: ChartTypeItem[]
}

export const chartCategories: ChartCategory[] = [
  {
    key: 'column_bar', name: '柱/条图',
    types: [
      { value: 'column', label: '柱状图' },
      { value: 'bar', label: '条形图' },
      { value: 'stacked_column', label: '堆叠柱图' },
      { value: 'stacked_bar', label: '堆叠条形' },
      { value: 'bar_stack_horizontal', label: '水平堆叠' },
      { value: 'percent_bar', label: '百分比柱' },
      { value: 'percentage_bar_stack_horizontal', label: '水平百分比' },
      { value: 'bar_group', label: '分组柱图' },
      { value: 'bar_range', label: '区间条形' },
      { value: 'bidirectional_bar', label: '双向条形' },
      { value: 'waterfall', label: '瀑布图' },
      { value: 'bullet_graph', label: '子弹图' }
    ]
  },
  {
    key: 'line_area', name: '线/面图',
    types: [
      { value: 'line', label: '折线图' },
      { value: 'area', label: '面积图' },
      { value: 'stacked_line', label: '堆叠折线' },
      { value: 'stacked_area', label: '堆叠面积' },
      { value: 'percent_area', label: '百分比面积' }
    ]
  },
  {
    key: 'pie_ring', name: '饼图',
    types: [
      { value: 'pie', label: '饼图' },
      { value: 'doughnut', label: '环形图' },
      { value: 'nightingale_rose', label: '玫瑰图' },
      { value: 'pie_donut_rose', label: '环形玫瑰' }
    ]
  },
  {
    key: 'indicator', name: '指标',
    types: [
      { value: 'metric_card', label: '指标卡' },
      { value: 'gauge', label: '仪表盘' },
      { value: 'liquid_fill', label: '水球图' },
      { value: 'progress_bar', label: '进度条' }
    ]
  },
  {
    key: 'table', name: '表格',
    types: [
      { value: 'detail_table', label: '明细表' },
      { value: 'pivot_table', label: '汇总表' }
    ]
  },
  {
    key: 'distribution', name: '分布图',
    types: [
      { value: 'scatter', label: '散点图' },
      { value: 'multi_scatter', label: '多维散点' },
      { value: 'bubble', label: '气泡图' },
      { value: 'quadrant', label: '象限图' },
      { value: 'heatmap', label: '热力图' },
      { value: 'treemap', label: '矩形树图' },
      { value: 'circle_packing', label: '圆形填充' },
      { value: 'sunburst', label: '旭日图' }
    ]
  },
  {
    key: 'map', name: '地图',
    types: [
      { value: 'china_map', label: '中国地图' },
      { value: 'province_map', label: '省份地图' },
      { value: 'flow_map', label: '流向地图' }
    ]
  },
  {
    key: 'relation', name: '关系图',
    types: [
      { value: 'radar', label: '雷达图' },
      { value: 'funnel', label: '漏斗图' },
      { value: 'sankey', label: '桑基图' },
      { value: 'wordcloud', label: '词云' },
      { value: 'boxplot', label: '箱线图' }
    ]
  },
  {
    key: 'dual', name: '双轴图',
    types: [
      { value: 'dual_axis', label: '双轴图' },
      { value: 'chart_mix', label: '柱线混合' },
      { value: 'kline', label: 'K线图' }
    ]
  },
]

// ─── Helpers ─────────────────────────────────────────────────────────────────

export function getChartLabel(value: string): string {
  for (const cat of chartCategories) {
    const t = cat.types.find((x) => x.value === value)
    if (t) return t.label
  }
  return value || '柱状图'
}

export function getThumb(value: string): string {
  return thumbs[value] || thumbs.column
}

export function getCategoryForType(value: string): string {
  for (const cat of chartCategories) {
    if (cat.types.some((t) => t.value === value)) return cat.key
  }
  return 'column_bar'
}

/**
 * Chart type classification matching DataEase's pattern:
 * - 'table-info': 明细表 (detail_table) — single combined zone, accepts both dim & metric
 * - 'table-normal': 汇总表 (pivot_table) — separate dim & metric zones
 * - 'indicator': metric_card, gauge, liquid_fill, progress_bar — metric-only zone
 * - 'chart': all other chart types — standard dim + metric zones
 */
export type ChartTypeClass = 'table-info' | 'table-normal' | 'indicator' | 'chart'

export function getChartTypeClass(chartType: string): ChartTypeClass {
  if (chartType === 'detail_table') return 'table-info'
  if (chartType === 'pivot_table') return 'table-normal'
  if (['metric_card', 'gauge', 'liquid_fill', 'progress_bar'].includes(chartType)) return 'indicator'
  return 'chart'
}

/** Style sections each chart type class should show */
export function getStyleProperties(typeClass: ChartTypeClass): string[] {
  switch (typeClass) {
    case 'table-info':
    case 'table-normal':
      return ['basic-style', 'title', 'background', 'border', 'tooltip', 'table-header', 'table-cell', 'table-total']
    case 'indicator':
      return ['title', 'indicator-value', 'indicator-name', 'background', 'border']
    case 'chart':
      return ['basic-style', 'title', 'legend', 'background', 'border', 'label', 'tooltip', 'x-axis', 'y-axis', 'color-scheme']
  }
}

/** Advanced (senior) sections each chart type class should show */
export function getAdvancedProperties(typeClass: ChartTypeClass): string[] {
  switch (typeClass) {
    case 'table-info':
    case 'table-normal':
      return ['function-cfg', 'scroll-cfg', 'threshold', 'linkage', 'jump-set']
    case 'indicator':
      return ['function-cfg', 'threshold', 'linkage', 'jump-set']
    case 'chart':
      return ['function-cfg', 'assist-line', 'threshold', 'linkage', 'jump-set']
  }
}

// ─── Field type helpers (matching DataEase's field icon system) ──────────────

export type FieldIconType = 'text' | 'value' | 'time' | 'bool'

export function getFieldIconType(fieldType?: string): FieldIconType {
  const t = (fieldType || '').toUpperCase()
  if (t === 'NUMBER' || t === 'DECIMAL' || t === 'INT' || t === 'INTEGER' || t === 'BIGINT' || t === 'FLOAT' || t === 'DOUBLE') return 'value'
  if (t === 'DATE' || t === 'DATETIME' || t === 'TIMESTAMP' || t === 'TIME') return 'time'
  if (t === 'BOOLEAN' || t === 'BOOL' || t === 'BIT') return 'bool'
  return 'text'
}

export function getFieldBadgeText(fieldType?: string, isComputed?: boolean): string {
  if (isComputed) return 'fx'
  const t = getFieldIconType(fieldType)
  const map: Record<FieldIconType, string> = { text: 'T', value: '#', time: 'D', bool: 'B' }
  return map[t]
}

export function getFieldBadgeClass(fieldType?: string, isComputed?: boolean): string {
  if (isComputed) return 'field-badge--computed'
  return 'field-badge--' + getFieldIconType(fieldType)
}

/** Color schemes for chart color picker */
export const colorSchemes = [
  ['#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de', '#3ba272'],
  ['#dd6b66', '#759aa0', '#e69d87', '#8dc1a9', '#ea7e53', '#eedd78'],
  ['#37A2DA', '#32C5E9', '#67E0E3', '#9FE6B8', '#FFDB5C', '#ff9f7f'],
]
