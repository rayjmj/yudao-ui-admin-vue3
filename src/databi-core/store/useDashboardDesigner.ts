/**
 * Dashboard 设计器 Pinia Store
 */
import { defineStore } from 'pinia'
import { ref, reactive, computed } from 'vue'
import { v4 as uuidv4 } from 'uuid'
import type {
  DashboardWidget, DashboardWidgetType, GridPosition,
  LayoutConfig, GlobalStyle, StyleConfig
} from '../types'
import { useUndoRedo } from '../composables/useUndoRedo'
import { useClipboard } from '../composables/useClipboard'
import { useLinkage } from '../composables/useLinkage'
import { getWidgetDefOrDefault } from '../registry/WidgetRegistry'
import { DashboardApi } from '@/api/databi/dashboard'

export const useDashboardDesigner = defineStore('dashboardDesigner', () => {
  // ─── 基础数据 ────────────────────────────────────────────────────────────────
  const dashboardId = ref<number | null>(null)
  const dashboardName = ref('未命名仪表盘')
  const dashboardStatus = ref<'draft' | 'published'>('draft')

  // ─── 画布配置 ────────────────────────────────────────────────────────────────
  const layoutConfig = reactive<LayoutConfig>({ cols: 24, rowHeight: 30, gap: 8 })
  const globalStyle = reactive<GlobalStyle>({})

  // ─── 组件列表 ────────────────────────────────────────────────────────────────
  const widgets = ref<DashboardWidget[]>([])

  // ─── 选择状态 ────────────────────────────────────────────────────────────────
  const selectedId = ref<string | null>(null)
  const selectedWidget = computed(() => widgets.value.find(w => w.id === selectedId.value) ?? null)

  // ─── 视图状态 ────────────────────────────────────────────────────────────────
  const zoom = ref(1)
  const showRulers = ref(true)
  const showGuides = ref(true)
  const snapToGrid = ref(true)
  const isDirty = ref(false)
  const saving = ref(false)

  // ─── Undo/Redo ────────────────────────────────────────────────────────────────
  const history = useUndoRedo(widgets)

  // ─── 剪贴板 ─────────────────────────────────────────────────────────────────
  const clipboard = useClipboard<DashboardWidget>()

  // ─── 联动/筛选 ───────────────────────────────────────────────────────────────
  const linkage = useLinkage()

  // ─── CRUD ────────────────────────────────────────────────────────────────────

  function addWidget(type: DashboardWidgetType, overrides?: Partial<DashboardWidget>): DashboardWidget {
    const def = getWidgetDefOrDefault(type)
    const id = uuidv4()
    const widget: DashboardWidget = {
      id,
      type,
      title: def.label,
      grid: { x: 1, y: _nextRow(), w: def.defaultGrid.w, h: def.defaultGrid.h },
      style: def.defaultStyle?.() ?? {},
      extra: def.defaultExtra?.() ?? {},
      ...overrides
    }
    widgets.value = [...widgets.value, widget]
    history.commitAdd(widget)
    selectedId.value = id
    isDirty.value = true
    return widget
  }

  function updateWidget(id: string, patch: Partial<DashboardWidget>) {
    const idx = widgets.value.findIndex(w => w.id === id)
    if (idx < 0) return
    const before = widgets.value[idx]
    const after = { ...before, ...patch }
    widgets.value = [...widgets.value.slice(0, idx), after, ...widgets.value.slice(idx + 1)]
    history.commitUpdate(before, after)
    isDirty.value = true
  }

  function updateWidgetStyle(id: string, stylePatch: Partial<StyleConfig>) {
    const w = widgets.value.find(w => w.id === id)
    if (!w) return
    updateWidget(id, { style: { ...w.style, ...stylePatch } })
  }

  function moveWidget(id: string, grid: Partial<GridPosition>) {
    const w = widgets.value.find(w => w.id === id)
    if (!w) return
    const before = { ...w.grid }
    const after = { ...w.grid, ...grid }
    // 边界检查
    after.x = Math.max(1, Math.min(after.x, layoutConfig.cols - after.w + 1))
    after.y = Math.max(1, after.y)
    after.w = Math.max(1, Math.min(after.w, layoutConfig.cols - after.x + 1))
    after.h = Math.max(1, after.h)
    updateWidget(id, { grid: after })
    history.commitMove([{ id, before, after }])
  }

  function removeWidget(id: string) {
    const w = widgets.value.find(w => w.id === id)
    if (!w) return
    history.commitRemove(w)
    widgets.value = widgets.value.filter(w => w.id !== id)
    if (selectedId.value === id) selectedId.value = null
    isDirty.value = true
  }

  function duplicateWidget(id: string) {
    const w = widgets.value.find(w => w.id === id)
    if (!w) return
    const newWidget: DashboardWidget = {
      ...JSON.parse(JSON.stringify(w)),
      id: uuidv4(),
      title: w.title + ' 副本',
      grid: { ...w.grid, x: w.grid.x + 1, y: w.grid.y + 1 }
    }
    widgets.value = [...widgets.value, newWidget]
    history.commitAdd(newWidget)
    selectedId.value = newWidget.id
    isDirty.value = true
    return newWidget
  }

  // ─── 图层排序 ────────────────────────────────────────────────────────────────

  function reorderWidgets(ids: string[]) {
    const before = widgets.value.map(w => w.id)
    const map = new Map(widgets.value.map(w => [w.id, w]))
    const ordered: DashboardWidget[] = []
    for (const id of ids) { const w = map.get(id); if (w) ordered.push(w) }
    // 补上不在 ids 里的（理论上不应出现）
    for (const w of widgets.value) { if (!ids.includes(w.id)) ordered.push(w) }
    widgets.value = ordered
    history.commit([{ type: 'reorder', ids, before, after: ids }])
    isDirty.value = true
  }

  // ─── 批量操作 ────────────────────────────────────────────────────────────────

  function lockWidget(id: string, locked: boolean) {
    updateWidget(id, { locked })
  }

  function toggleVisibility(id: string) {
    const w = widgets.value.find(w => w.id === id)
    if (!w) return
    updateWidget(id, { hidden: !w.hidden })
  }

  // ─── 剪贴板操作 ──────────────────────────────────────────────────────────────

  function copySelected() {
    if (selectedId.value) {
      const w = widgets.value.find(w => w.id === selectedId.value)
      if (w) clipboard.copy(w)
    }
  }

  function cutSelected() {
    if (selectedId.value) {
      const w = widgets.value.find(w => w.id === selectedId.value)
      if (w) {
        clipboard.cut(w)
        removeWidget(w.id)
      }
    }
  }

  function pasteFromClipboard() {
    const pasted = clipboard.paste(() => uuidv4())
    for (const w of pasted) {
      w.grid = { ...w.grid, x: w.grid.x + 1, y: w.grid.y + 1 }
      widgets.value = [...widgets.value, w]
      history.commitAdd(w)
    }
    if (pasted.length) selectedId.value = pasted[pasted.length - 1].id
    isDirty.value = true
  }

  function deleteSelected() {
    if (selectedId.value) removeWidget(selectedId.value)
  }

  // ─── 数据加载/保存 ────────────────────────────────────────────────────────────

  async function load(id: number) {
    dashboardId.value = id
    const detail = await DashboardApi.getDashboardDetail(id)
    if (!detail) return
    const d = detail.dashboard || detail
    dashboardName.value = d.name || '未命名'
    dashboardStatus.value = d.status || 'draft'
    if (d.layoutConfig) {
      try { Object.assign(layoutConfig, JSON.parse(d.layoutConfig)) } catch {}
    }
    if (d.globalStyle) {
      try { Object.assign(globalStyle, JSON.parse(d.globalStyle)) } catch {}
    }
    const rawWidgets = detail.widgets || []
    widgets.value = rawWidgets.map(_voToWidget).filter(Boolean) as DashboardWidget[]
    history.clear()
    isDirty.value = false
  }

  async function save() {
    if (!dashboardId.value) return
    saving.value = true
    try {
      await DashboardApi.updateDashboard({
        id: dashboardId.value,
        name: dashboardName.value,
        layoutConfig: JSON.stringify(layoutConfig),
        globalStyle: JSON.stringify(globalStyle)
      })
      await DashboardApi.saveWidgetBatch(dashboardId.value, widgets.value.map(_widgetToVo))
      isDirty.value = false
    } finally {
      saving.value = false
    }
  }

  async function publish() {
    await save()
    if (!dashboardId.value) return
    await DashboardApi.publishDashboard(dashboardId.value)
    dashboardStatus.value = 'published'
  }

  // ─── 内部工具 ────────────────────────────────────────────────────────────────

  function _nextRow(): number {
    if (!widgets.value.length) return 1
    return Math.max(...widgets.value.map(w => w.grid.y + w.grid.h))
  }

  function _voToWidget(vo: any): DashboardWidget | null {
    if (!vo) return null
    let extra = {}
    let style: StyleConfig = {}
    let chartConfig
    try { extra = JSON.parse(vo.config || '{}') } catch {}
    try {
      const sc = JSON.parse(vo.styleConfig || '{}')
      chartConfig = sc.chartConfig
      delete sc.chartConfig
      style = sc
    } catch {}
    return {
      id: String(vo.id || uuidv4()),
      type: vo.widgetType as DashboardWidgetType,
      title: vo.title || '',
      grid: { x: vo.gridX || 1, y: vo.gridY || 1, w: vo.gridW || 6, h: vo.gridH || 4 },
      chartId: vo.chartId,
      chartConfig,
      style,
      extra
    }
  }

  function _widgetToVo(w: DashboardWidget) {
    return {
      id: isNaN(Number(w.id)) ? undefined : Number(w.id),
      dashboardId: dashboardId.value!,
      widgetType: w.type,
      chartId: w.chartId,
      title: w.title,
      gridX: w.grid.x, gridY: w.grid.y, gridW: w.grid.w, gridH: w.grid.h,
      config: JSON.stringify(w.extra || {}),
      styleConfig: JSON.stringify({ ...w.style, chartConfig: w.chartConfig }),
      ordinal: widgets.value.indexOf(w)
    }
  }

  // ─── 重置 ────────────────────────────────────────────────────────────────────

  function $reset() {
    dashboardId.value = null
    dashboardName.value = '未命名仪表盘'
    dashboardStatus.value = 'draft'
    widgets.value = []
    selectedId.value = null
    zoom.value = 1
    isDirty.value = false
    history.clear()
    clipboard.clear()
    linkage.resetAllFilters()
  }

  return {
    dashboardId, dashboardName, dashboardStatus,
    layoutConfig, globalStyle,
    widgets, selectedId, selectedWidget,
    zoom, showRulers, showGuides, snapToGrid, isDirty, saving,
    history, linkage,
    // 顶层暴露，避免模板中 .value 访问嵌套 computed 失效
    canUndo: computed(() => history.canUndo.value),
    canRedo: computed(() => history.canRedo.value),
    addWidget, updateWidget, updateWidgetStyle, moveWidget, removeWidget, duplicateWidget,
    reorderWidgets, lockWidget, toggleVisibility,
    copySelected, cutSelected, pasteFromClipboard, deleteSelected,
    load, save, publish, $reset
  }
})
