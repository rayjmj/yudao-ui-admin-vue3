/**
 * Widget 类型注册表 —— 单一事实来源
 * 新增组件类型只需在此注册，无需修改 canvas/preview/property panel
 */

import type {
  AnyWidgetType, WidgetCategory, GridPosition, PixelPosition,
  StyleConfig, WidgetExtra, DashboardWidgetType, ScreenComponentType
} from '../types'

// ─── 属性面板 Tab 枚举 ─────────────────────────────────────────────────────────
export type PropertyPanelTab = 'data' | 'style' | 'linkage' | 'drill' | 'animation' | 'advanced'

// ─── 样式属性 key 枚举（属性面板读取这个列表决定展示哪些控件）──────────────────────
export type StylePropKey =
  | 'colorScheme' | 'chartColors' | 'chartBg'
  | 'title' | 'legend' | 'tooltip' | 'datazoom'
  | 'border' | 'shadow' | 'borderRadius' | 'padding'
  | 'refreshInterval'
  | 'nullHandling' | 'thousandSep' | 'decimals'
  | 'tableConfig' | 'indicatorConfig'
  | 'conditionalStyles' | 'refLines'
  | 'textStyle' | 'imageStyle' | 'videoStyle'

// ─── 组件定义 ──────────────────────────────────────────────────────────────────

export interface WidgetDef {
  type: AnyWidgetType
  label: string
  icon: string                    // element-plus icon name 或 SVG
  category: WidgetCategory
  screenOnly?: boolean            // 大屏专属（不在仪表盘中出现）
  dashboardOnly?: boolean         // 仪表盘专属

  // 默认位置/尺寸
  defaultGrid: Pick<GridPosition, 'w' | 'h'>
  defaultPixel: Pick<PixelPosition, 'w' | 'h'>

  // 属性面板
  panels: PropertyPanelTab[]
  styleProps?: StylePropKey[]

  // 默认配置
  defaultStyle?: () => Partial<StyleConfig>
  defaultExtra?: () => Partial<WidgetExtra>
}

// ─── 注册表 ────────────────────────────────────────────────────────────────────

const registry = new Map<AnyWidgetType, WidgetDef>()

export function registerWidget(def: WidgetDef) {
  registry.set(def.type, def)
}

export function getWidgetDef(type: AnyWidgetType): WidgetDef | undefined {
  return registry.get(type)
}

export function getWidgetDefOrDefault(type: AnyWidgetType): WidgetDef {
  return registry.get(type) ?? {
    type,
    label: type,
    icon: 'ep:grid',
    category: 'layout',
    defaultGrid: { w: 6, h: 4 },
    defaultPixel: { w: 300, h: 200 },
    panels: ['style'],
    styleProps: []
  }
}

export function getAllWidgetDefs(): WidgetDef[] {
  return [...registry.values()]
}

export function getWidgetsByCategory(cat: WidgetCategory, screenMode = false): WidgetDef[] {
  return [...registry.values()].filter(d => {
    if (d.category !== cat) return false
    if (!screenMode && d.screenOnly) return false
    if (screenMode && d.dashboardOnly) return false
    return true
  })
}

// ─── 图表类型（子类型） Widget ─────────────────────────────────────────────────

const CHART_PANELS: PropertyPanelTab[] = ['data', 'style', 'linkage', 'drill', 'animation', 'advanced']
const CHART_STYLE: StylePropKey[] = ['colorScheme', 'chartColors', 'chartBg', 'title', 'legend', 'tooltip', 'datazoom', 'border', 'shadow', 'borderRadius', 'padding', 'refreshInterval', 'nullHandling', 'thousandSep', 'decimals', 'refLines', 'conditionalStyles']

registerWidget({
  type: 'chart',
  label: '图表',
  icon: 'ep:histogram',
  category: 'chart',
  defaultGrid: { w: 8, h: 10 },
  defaultPixel: { w: 400, h: 300 },
  panels: CHART_PANELS,
  styleProps: CHART_STYLE
})

registerWidget({
  type: 'chart-table',
  label: '表格',
  icon: 'ep:grid',
  category: 'chart',
  defaultGrid: { w: 12, h: 12 },
  defaultPixel: { w: 600, h: 400 },
  panels: CHART_PANELS,
  styleProps: [...CHART_STYLE, 'tableConfig']
})

registerWidget({
  type: 'chart-card',
  label: '指标卡',
  icon: 'ep:data-analysis',
  category: 'chart',
  defaultGrid: { w: 4, h: 4 },
  defaultPixel: { w: 200, h: 150 },
  panels: CHART_PANELS,
  styleProps: ['colorScheme', 'chartColors', 'chartBg', 'title', 'border', 'shadow', 'borderRadius', 'padding', 'refreshInterval', 'indicatorConfig', 'conditionalStyles']
})

registerWidget({
  type: 'chart-map',
  label: '地图',
  icon: 'ep:location',
  category: 'chart',
  defaultGrid: { w: 12, h: 14 },
  defaultPixel: { w: 600, h: 450 },
  panels: CHART_PANELS,
  styleProps: ['colorScheme', 'chartColors', 'chartBg', 'title', 'border', 'shadow', 'refreshInterval']
})

// ─── 筛选类 ────────────────────────────────────────────────────────────────────

registerWidget({
  type: 'filter',
  label: '下拉筛选',
  icon: 'ep:arrow-down',
  category: 'filter',
  defaultGrid: { w: 4, h: 2 },
  defaultPixel: { w: 200, h: 50 },
  panels: ['style', 'advanced'],
  styleProps: ['border', 'shadow', 'borderRadius', 'padding']
})

registerWidget({
  type: 'filter-input',
  label: '输入搜索',
  icon: 'ep:search',
  category: 'filter',
  defaultGrid: { w: 4, h: 2 },
  defaultPixel: { w: 200, h: 50 },
  panels: ['style', 'advanced'],
  styleProps: ['border', 'shadow', 'borderRadius']
})

registerWidget({
  type: 'filter-date',
  label: '日期筛选',
  icon: 'ep:calendar',
  category: 'filter',
  defaultGrid: { w: 6, h: 2 },
  defaultPixel: { w: 280, h: 50 },
  panels: ['style', 'advanced'],
  styleProps: ['border', 'shadow', 'borderRadius']
})

registerWidget({
  type: 'filter-number',
  label: '数值筛选',
  icon: 'ep:odometer',
  category: 'filter',
  defaultGrid: { w: 6, h: 2 },
  defaultPixel: { w: 280, h: 50 },
  panels: ['style', 'advanced'],
  styleProps: ['border', 'shadow', 'borderRadius']
})

// ─── 媒体类 ────────────────────────────────────────────────────────────────────

registerWidget({
  type: 'text',
  label: '文本',
  icon: 'ep:document',
  category: 'media',
  defaultGrid: { w: 6, h: 2 },
  defaultPixel: { w: 300, h: 60 },
  panels: ['style', 'animation'],
  styleProps: ['textStyle', 'border', 'shadow', 'borderRadius', 'padding', 'chartBg'],
  defaultExtra: () => ({ content: '文本内容', fontSize: 14, fontColor: '#303133' })
})

registerWidget({
  type: 'text-marquee',
  label: '跑马灯',
  icon: 'ep:right',
  category: 'media',
  defaultGrid: { w: 12, h: 2 },
  defaultPixel: { w: 500, h: 50 },
  panels: ['style', 'animation'],
  styleProps: ['textStyle', 'border', 'chartBg'],
  defaultExtra: () => ({ content: '滚动文字', marquee: true, speed: 50 })
})

registerWidget({
  type: 'rich-text',
  label: '富文本',
  icon: 'ep:edit',
  category: 'media',
  defaultGrid: { w: 8, h: 6 },
  defaultPixel: { w: 400, h: 250 },
  panels: ['style'],
  styleProps: ['border', 'shadow', 'borderRadius', 'padding', 'chartBg']
})

registerWidget({
  type: 'image',
  label: '图片',
  icon: 'ep:picture',
  category: 'media',
  defaultGrid: { w: 4, h: 6 },
  defaultPixel: { w: 200, h: 200 },
  panels: ['style', 'animation'],
  styleProps: ['imageStyle', 'border', 'shadow', 'borderRadius']
})

registerWidget({
  type: 'video',
  label: '视频',
  icon: 'ep:video-camera',
  category: 'media',
  defaultGrid: { w: 8, h: 10 },
  defaultPixel: { w: 400, h: 300 },
  panels: ['style', 'animation'],
  styleProps: ['videoStyle', 'border', 'shadow', 'borderRadius']
})

registerWidget({
  type: 'iframe',
  label: '嵌入网页',
  icon: 'ep:monitor',
  category: 'media',
  defaultGrid: { w: 12, h: 12 },
  defaultPixel: { w: 600, h: 400 },
  panels: ['style'],
  styleProps: ['border', 'shadow', 'borderRadius']
})

// ─── 布局类 ────────────────────────────────────────────────────────────────────

registerWidget({
  type: 'tab',
  label: '标签页',
  icon: 'ep:notebook',
  category: 'layout',
  defaultGrid: { w: 12, h: 14 },
  defaultPixel: { w: 600, h: 400 },
  panels: ['style'],
  styleProps: ['chartBg', 'border', 'shadow', 'borderRadius']
})

registerWidget({
  type: 'canvas-board',
  label: '卡片背景',
  icon: 'ep:files',
  category: 'layout',
  defaultGrid: { w: 8, h: 8 },
  defaultPixel: { w: 400, h: 300 },
  panels: ['style'],
  styleProps: ['chartBg', 'border', 'shadow', 'borderRadius', 'padding']
})

// ─── 装饰类 ────────────────────────────────────────────────────────────────────

registerWidget({
  type: 'decoration',
  label: '装饰边框',
  icon: 'ep:aim',
  category: 'decoration',
  defaultGrid: { w: 8, h: 6 },
  defaultPixel: { w: 400, h: 200 },
  panels: ['style', 'animation'],
  styleProps: ['border', 'chartBg'],
  defaultExtra: () => ({ decorationType: 'border-1' })
})

registerWidget({
  type: 'decoration-divider',
  label: '分割线',
  icon: 'ep:minus',
  category: 'decoration',
  defaultGrid: { w: 24, h: 1 },
  defaultPixel: { w: 600, h: 4 },
  panels: ['style', 'animation'],
  styleProps: ['border'],
  defaultExtra: () => ({ decorationType: 'divider-h' })
})

// ─── 大屏专属 ──────────────────────────────────────────────────────────────────

registerWidget({
  type: 'time-clock',
  label: '时钟',
  icon: 'ep:timer',
  category: 'screen-only',
  screenOnly: true,
  defaultGrid: { w: 6, h: 4 },
  defaultPixel: { w: 300, h: 100 },
  panels: ['style', 'animation'],
  styleProps: ['textStyle', 'chartBg'],
  defaultExtra: () => ({ format: 'HH:mm:ss', showDate: true })
})

registerWidget({
  type: 'shape',
  label: '形状',
  icon: 'ep:crop',
  category: 'screen-only',
  screenOnly: true,
  defaultGrid: { w: 4, h: 4 },
  defaultPixel: { w: 150, h: 150 },
  panels: ['style', 'animation'],
  styleProps: ['border', 'chartBg'],
  defaultExtra: () => ({ shapeType: 'rect', fillColor: '#5470c6', strokeWidth: 0 })
})

registerWidget({
  type: 'icon',
  label: '图标',
  icon: 'ep:star',
  category: 'screen-only',
  screenOnly: true,
  defaultGrid: { w: 2, h: 2 },
  defaultPixel: { w: 60, h: 60 },
  panels: ['style', 'animation'],
  styleProps: ['chartBg'],
  defaultExtra: () => ({ iconName: 'ep:star', iconColor: '#5470c6', iconSize: 32 })
})

registerWidget({
  type: 'stream-media',
  label: '流媒体',
  icon: 'ep:video-play',
  category: 'screen-only',
  screenOnly: true,
  defaultGrid: { w: 8, h: 8 },
  defaultPixel: { w: 400, h: 300 },
  panels: ['style', 'animation'],
  styleProps: ['border', 'borderRadius']
})
