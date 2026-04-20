/**
 * 跨组件联动事件总线
 * 支持：图表点击联动、全局筛选器联动、钻取
 */
import { ref, type Ref } from 'vue'
import type { LinkageEvent, GlobalFilterValue, FilterConfig, FilterOperator } from '../types'

export function useLinkage() {
  // 图表点击产生的联动过滤器：widgetId -> FilterConfig[]
  const linkageFilters = ref<Record<string, FilterConfig[]>>({})

  // 全局筛选条产生的过滤器：filterId -> GlobalFilterValue
  const globalFilters = ref<Record<string, GlobalFilterValue>>({})

  // 钻取路径：widgetId -> { field, value }[]
  const drillPaths = ref<Record<string, { field: string; value: any }[]>>({})

  /**
   * 图表被点击时触发联动
   * 更新所有 enableLinkage=true 且 linkageDimension 匹配的 widget 的过滤器
   */
  function onChartClick(event: LinkageEvent, allWidgets: { id: string; style?: { enableLinkage?: boolean; linkageDimension?: string } }[]) {
    for (const w of allWidgets) {
      if (!w.style?.enableLinkage) continue
      const dim = w.style.linkageDimension
      if (!dim || dim !== event.field) continue
      linkageFilters.value[w.id] = [{
        field: event.field,
        operator: '=' as FilterOperator,
        value: event.value
      }]
    }
  }

  /** 清除所有联动过滤器（点击空白处时调用） */
  function clearLinkage() {
    linkageFilters.value = {}
  }

  /** 全局筛选器值变化 */
  function onFilterChange(filterId: string, filter: GlobalFilterValue | null) {
    if (filter === null) {
      delete globalFilters.value[filterId]
    } else {
      globalFilters.value[filterId] = filter
    }
  }

  /** 重置某个筛选器 */
  function resetFilter(filterId: string) {
    delete globalFilters.value[filterId]
  }

  /** 重置所有筛选器 */
  function resetAllFilters() {
    globalFilters.value = {}
    linkageFilters.value = {}
  }

  /** 钻取：点击下钻 */
  function drillDown(widgetId: string, field: string, value: any) {
    if (!drillPaths.value[widgetId]) drillPaths.value[widgetId] = []
    drillPaths.value[widgetId].push({ field, value })
  }

  /** 钻取：回退一层 */
  function drillUp(widgetId: string) {
    const path = drillPaths.value[widgetId]
    if (path && path.length > 0) path.pop()
  }

  /** 钻取：回到顶层 */
  function drillReset(widgetId: string) {
    delete drillPaths.value[widgetId]
  }

  /**
   * 获取某个 widget 的合并过滤器（基础 + 联动 + 全局 + 钻取）
   */
  function getMergedFilters(widgetId: string, baseFilters: FilterConfig[]): FilterConfig[] {
    const linkage = linkageFilters.value[widgetId] || []
    const global = Object.values(globalFilters.value).map(f => ({
      field: f.field,
      operator: f.operator,
      value: f.value,
      valueEnd: f.valueEnd
    }))
    const drill = (drillPaths.value[widgetId] || []).map(d => ({
      field: d.field,
      operator: '=' as FilterOperator,
      value: d.value
    }))
    return [...baseFilters, ...global, ...linkage, ...drill]
  }

  /** 获取某个 widget 当前钻取层级的维度字段（用于决定使用哪个 drillField） */
  function getCurrentDrillField(widgetId: string, drillFields: string[]): string | null {
    const depth = (drillPaths.value[widgetId] || []).length
    return drillFields[depth] ?? null
  }

  return {
    linkageFilters,
    globalFilters,
    drillPaths,
    onChartClick,
    clearLinkage,
    onFilterChange,
    resetFilter,
    resetAllFilters,
    drillDown,
    drillUp,
    drillReset,
    getMergedFilters,
    getCurrentDrillField
  }
}
