/**
 * 共享的 widget 类型定义和工具函数。
 * 消除仪表盘设计器、移动端编辑器、预览器等多处重复定义。
 */

/** 全部 widget 类型对应的中文标签 */
export const WIDGET_TYPE_LABELS: Record<string, string> = {
  chart: '图表',
  'chart-table': '表格',
  'chart-card': '指标卡',
  'chart-map': '地图',
  filter: '下拉筛选',
  'filter-input': '输入搜索',
  'filter-date': '日期筛选',
  'filter-number': '数值筛选',
  text: '文本',
  'text-marquee': '滚动文字',
  image: '图片',
  video: '视频',
  iframe: '嵌入网页',
  tab: '标签页',
  decoration: '装饰边框',
  'decoration-divider': '分割线',
  'time-clock': '时钟',
  'stream-media': '流媒体',
  'picture-group': '数据图片组',
  'rich-text': '富文本',
  'rect-shape': '矩形',
  'circle-shape': '圆形',
  'triangle-shape': '三角形',
  'canvas-board': '卡片背景',
  'canvas-icon': '图标'
}

/** 获取 widget 类型对应的中文标签 */
export function getWidgetTypeLabel(type: string): string {
  return WIDGET_TYPE_LABELS[type] || type || '组件'
}

/** 判断是否为图表类 widget */
export function isChartWidgetType(type: string): boolean {
  return type === 'chart' || type === 'chart-table' || type === 'chart-card' || type === 'chart-map'
}

/** 判断是否为装饰类 widget（移动端默认隐藏） */
export function isDecorationWidgetType(type: string): boolean {
  return type === 'decoration' || type === 'decoration-divider'
}

/** 判断是否为筛选类 widget */
export function isFilterWidgetType(type: string): boolean {
  return type.startsWith('filter')
}

/** 新建 widget 时的默认网格尺寸 */
export function getWidgetDefaultGridSize(type: string): { w: number; h: number } {
  if (isFilterWidgetType(type)) return { w: 6, h: 2 }
  if (type === 'text' || type === 'text-marquee') return { w: 12, h: 2 }
  if (type === 'decoration-divider') return { w: 24, h: 1 }
  if (type === 'image') return { w: 6, h: 6 }
  if (type === 'tab') return { w: 12, h: 8 }
  return { w: 6, h: 4 }
}

/** 新建 widget 时的默认配置 */
export function getWidgetDefaultConfig(type: string): Record<string, any> {
  switch (type) {
    case 'text-marquee':
      return { content: '滚动文字', marquee: true, speed: 50 }
    case 'decoration-divider':
      return { decorationType: 'divider-h' }
    case 'decoration':
      return { decorationType: 'border-1' }
    case 'filter':
      return { filterType: 'select' }
    case 'filter-date':
      return { filterType: 'dateRange' }
    case 'filter-input':
      return { filterType: 'input' }
    case 'filter-number':
      return { filterType: 'number' }
    default:
      return {}
  }
}
