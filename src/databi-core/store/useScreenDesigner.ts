/**
 * Screen 设计器 Pinia Store
 */
import { defineStore } from 'pinia'
import { ref, reactive, computed } from 'vue'
import { v4 as uuidv4 } from 'uuid'
import type {
  ScreenComponent, ScreenComponentType, PixelPosition,
  BackgroundConfig, GlobalStyle, StyleConfig, AnimationConfig
} from '../types'
import { defaultAnimation, defaultScreenComponent } from '../types'
import { useUndoRedo } from '../composables/useUndoRedo'
import { useClipboard } from '../composables/useClipboard'
import { useLinkage } from '../composables/useLinkage'
import { getWidgetDefOrDefault } from '../registry/WidgetRegistry'
import { ScreenApi } from '@/api/databi/screen'

export const useScreenDesigner = defineStore('screenDesigner', () => {
  // ─── 基础数据 ────────────────────────────────────────────────────────────────
  const screenId = ref<number | null>(null)
  const screenName = ref('未命名大屏')
  const screenStatus = ref<'draft' | 'published'>('draft')

  // ─── 画布配置 ────────────────────────────────────────────────────────────────
  const canvasWidth = ref(1920)
  const canvasHeight = ref(1080)
  const background = reactive<BackgroundConfig>({ type: 'color', color: '#0d1117' })
  const globalStyle = reactive<GlobalStyle>({})

  // ─── 组件列表 ────────────────────────────────────────────────────────────────
  const components = ref<ScreenComponent[]>([])

  // ─── 选择状态 ────────────────────────────────────────────────────────────────
  const selectedIds = ref<string[]>([])          // 多选
  const selectedId = computed(() => selectedIds.value.length === 1 ? selectedIds.value[0] : null)
  const selectedComponents = computed(() => components.value.filter(c => selectedIds.value.includes(c.id)))
  const selectedComponent = computed(() => selectedId.value ? components.value.find(c => c.id === selectedId.value) ?? null : null)

  // ─── 视图状态 ────────────────────────────────────────────────────────────────
  const zoom = ref(0.75)
  const showRulers = ref(true)
  const showGuides = ref(true)
  const isDirty = ref(false)
  const saving = ref(false)

  // ─── Undo/Redo ────────────────────────────────────────────────────────────────
  const history = useUndoRedo(components)

  // ─── 剪贴板 ─────────────────────────────────────────────────────────────────
  const clipboard = useClipboard<ScreenComponent>()

  // ─── 联动 ────────────────────────────────────────────────────────────────────
  const linkage = useLinkage()

  // ─── 选择管理 ────────────────────────────────────────────────────────────────

  function select(id: string, multi = false) {
    if (multi) {
      if (selectedIds.value.includes(id)) {
        selectedIds.value = selectedIds.value.filter(i => i !== id)
      } else {
        selectedIds.value = [...selectedIds.value, id]
      }
    } else {
      selectedIds.value = [id]
    }
  }

  function selectAll() {
    selectedIds.value = components.value.map(c => c.id)
  }

  function deselectAll() {
    selectedIds.value = []
  }

  function selectByRect(rect: { x: number; y: number; w: number; h: number }) {
    const ids = components.value
      .filter(c => {
        const { x, y, w, h } = c.pixel
        return x < rect.x + rect.w && x + w > rect.x && y < rect.y + rect.h && y + h > rect.y
      })
      .map(c => c.id)
    selectedIds.value = ids
  }

  // ─── CRUD ────────────────────────────────────────────────────────────────────

  function addComponent(type: ScreenComponentType, overrides?: Partial<ScreenComponent>): ScreenComponent {
    const def = getWidgetDefOrDefault(type)
    const id = uuidv4()
    const maxZ = components.value.length ? Math.max(...components.value.map(c => c.pixel.z)) : 0
    const comp: ScreenComponent = {
      ...defaultScreenComponent(type, id),
      title: def.label,
      pixel: { x: 100, y: 100, w: def.defaultPixel.w, h: def.defaultPixel.h, z: maxZ + 1 },
      style: def.defaultStyle?.() ?? {},
      animation: defaultAnimation(),
      extra: def.defaultExtra?.() ?? {},
      ...overrides
    }
    components.value = [...components.value, comp]
    history.commitAdd(comp)
    selectedIds.value = [id]
    isDirty.value = true
    return comp
  }

  function updateComponent(id: string, patch: Partial<ScreenComponent>) {
    const idx = components.value.findIndex(c => c.id === id)
    if (idx < 0) return
    const before = components.value[idx]
    const after = { ...before, ...patch }
    components.value = [...components.value.slice(0, idx), after, ...components.value.slice(idx + 1)]
    history.commitUpdate(before, after)
    isDirty.value = true
  }

  function updateComponentStyle(id: string, stylePatch: Partial<StyleConfig>) {
    const c = components.value.find(c => c.id === id)
    if (!c) return
    updateComponent(id, { style: { ...c.style, ...stylePatch } })
  }

  function updateComponentAnimation(id: string, animPatch: Partial<AnimationConfig>) {
    const c = components.value.find(c => c.id === id)
    if (!c) return
    updateComponent(id, { animation: { ...c.animation, ...animPatch } })
  }

  function moveComponent(id: string, pixelPatch: Partial<PixelPosition>) {
    const c = components.value.find(c => c.id === id)
    if (!c) return
    const before = { ...c.pixel }
    const after = { ...c.pixel, ...pixelPatch }
    // 最小尺寸限制
    after.w = Math.max(10, after.w)
    after.h = Math.max(10, after.h)
    updateComponent(id, { pixel: after })
    history.commitMove([{ id, before, after }])
  }

  function moveMultiple(ids: string[], dx: number, dy: number) {
    const moves: { id: string; before: any; after: any }[] = []
    for (const id of ids) {
      const c = components.value.find(c => c.id === id)
      if (!c || c.locked) continue
      const before = { ...c.pixel }
      const after = { ...c.pixel, x: c.pixel.x + dx, y: c.pixel.y + dy }
      const idx = components.value.findIndex(c => c.id === id)
      components.value = [...components.value.slice(0, idx), { ...c, pixel: after }, ...components.value.slice(idx + 1)]
      moves.push({ id, before, after })
    }
    history.commitMove(moves)
    isDirty.value = true
  }

  function removeComponent(id: string) {
    const c = components.value.find(c => c.id === id)
    if (!c) return
    history.commitRemove(c)
    components.value = components.value.filter(c => c.id !== id)
    selectedIds.value = selectedIds.value.filter(i => i !== id)
    isDirty.value = true
  }

  function removeSelected() {
    const toRemove = selectedIds.value.filter(id => {
      const c = components.value.find(c => c.id === id)
      return c && !c.locked
    })
    toRemove.forEach(removeComponent)
  }

  function duplicateComponent(id: string) {
    const c = components.value.find(c => c.id === id)
    if (!c) return
    const newComp: ScreenComponent = {
      ...JSON.parse(JSON.stringify(c)),
      id: uuidv4(),
      title: c.title + ' 副本',
      pixel: { ...c.pixel, x: c.pixel.x + 20, y: c.pixel.y + 20, z: c.pixel.z + 1 }
    }
    components.value = [...components.value, newComp]
    history.commitAdd(newComp)
    selectedIds.value = [newComp.id]
    isDirty.value = true
    return newComp
  }

  // ─── Z-Index ──────────────────────────────────────────────────────────────────

  function bringToFront(id: string) {
    const maxZ = Math.max(...components.value.map(c => c.pixel.z))
    moveComponent(id, { z: maxZ + 1 })
  }

  function sendToBack(id: string) {
    const minZ = Math.min(...components.value.map(c => c.pixel.z))
    moveComponent(id, { z: minZ - 1 })
  }

  function bringForward(id: string) {
    const c = components.value.find(c => c.id === id)
    if (!c) return
    moveComponent(id, { z: c.pixel.z + 1 })
  }

  function sendBackward(id: string) {
    const c = components.value.find(c => c.id === id)
    if (!c) return
    moveComponent(id, { z: c.pixel.z - 1 })
  }

  // ─── 对齐操作（多选）──────────────────────────────────────────────────────────

  function alignSelected(align: 'left' | 'right' | 'top' | 'bottom' | 'centerH' | 'centerV') {
    const sel = selectedComponents.value.filter(c => !c.locked)
    if (sel.length < 2) return
    const moves: { id: string; before: any; after: any }[] = []

    const minX = Math.min(...sel.map(c => c.pixel.x))
    const maxX = Math.max(...sel.map(c => c.pixel.x + c.pixel.w))
    const minY = Math.min(...sel.map(c => c.pixel.y))
    const maxY = Math.max(...sel.map(c => c.pixel.y + c.pixel.h))

    for (const c of sel) {
      const before = { ...c.pixel }
      const after = { ...c.pixel }
      switch (align) {
        case 'left':    after.x = minX; break
        case 'right':   after.x = maxX - c.pixel.w; break
        case 'top':     after.y = minY; break
        case 'bottom':  after.y = maxY - c.pixel.h; break
        case 'centerH': after.x = (minX + maxX) / 2 - c.pixel.w / 2; break
        case 'centerV': after.y = (minY + maxY) / 2 - c.pixel.h / 2; break
      }
      const idx = components.value.findIndex(cc => cc.id === c.id)
      components.value = [...components.value.slice(0, idx), { ...c, pixel: after }, ...components.value.slice(idx + 1)]
      moves.push({ id: c.id, before, after })
    }
    history.commitMove(moves)
    isDirty.value = true
  }

  function distributeSelected(dir: 'horizontal' | 'vertical') {
    const sel = [...selectedComponents.value.filter(c => !c.locked)].sort((a, b) =>
      dir === 'horizontal' ? a.pixel.x - b.pixel.x : a.pixel.y - b.pixel.y
    )
    if (sel.length < 3) return
    const moves: { id: string; before: any; after: any }[] = []
    const first = sel[0], last = sel[sel.length - 1]
    const totalSpace = dir === 'horizontal'
      ? (last.pixel.x + last.pixel.w) - first.pixel.x
      : (last.pixel.y + last.pixel.h) - first.pixel.y
    const totalSize = sel.reduce((s, c) => s + (dir === 'horizontal' ? c.pixel.w : c.pixel.h), 0)
    const gap = (totalSpace - totalSize) / (sel.length - 1)
    let pos = dir === 'horizontal' ? first.pixel.x : first.pixel.y
    for (const c of sel) {
      const before = { ...c.pixel }
      const after = { ...c.pixel }
      if (dir === 'horizontal') { after.x = pos; pos += c.pixel.w + gap }
      else { after.y = pos; pos += c.pixel.h + gap }
      const idx = components.value.findIndex(cc => cc.id === c.id)
      components.value = [...components.value.slice(0, idx), { ...c, pixel: after }, ...components.value.slice(idx + 1)]
      moves.push({ id: c.id, before, after })
    }
    history.commitMove(moves)
    isDirty.value = true
  }

  // ─── 图层排序 ────────────────────────────────────────────────────────────────

  function reorderComponents(ids: string[]) {
    const map = new Map(components.value.map(c => [c.id, c]))
    const ordered: ScreenComponent[] = []
    for (const id of ids) { const c = map.get(id); if (c) ordered.push(c) }
    for (const c of components.value) { if (!ids.includes(c.id)) ordered.push(c) }
    components.value = ordered
    isDirty.value = true
  }

  // ─── 剪贴板 ──────────────────────────────────────────────────────────────────

  function copySelected() {
    const sel = selectedComponents.value
    if (!sel.length) return
    clipboard.copy(sel.length === 1 ? sel[0] : sel as any)
  }

  function cutSelected() {
    copySelected()
    removeSelected()
    clipboard.isCut.value = true
  }

  function pasteFromClipboard() {
    const pasted = clipboard.paste(() => uuidv4())
    for (const c of pasted) {
      c.pixel = { ...c.pixel, x: c.pixel.x + 20, y: c.pixel.y + 20 }
      components.value = [...components.value, c]
      history.commitAdd(c)
    }
    if (pasted.length) selectedIds.value = pasted.map(c => c.id)
    isDirty.value = true
  }

  // ─── 数据加载/保存 ────────────────────────────────────────────────────────────

  async function load(id: number) {
    screenId.value = id
    const detail = await ScreenApi.getScreenDetail(id)
    if (!detail) return
    const s = detail.screen || detail
    screenName.value = s.name || '未命名'
    screenStatus.value = s.status || 'draft'
    canvasWidth.value = s.canvasWidth || 1920
    canvasHeight.value = s.canvasHeight || 1080
    if (s.backgroundConfig) {
      try { Object.assign(background, JSON.parse(s.backgroundConfig)) } catch {}
    }
    components.value = (detail.components || []).map(_voToComponent).filter(Boolean) as ScreenComponent[]
    history.clear()
    isDirty.value = false
  }

  async function save() {
    if (!screenId.value) return
    saving.value = true
    try {
      await ScreenApi.updateScreen({
        id: screenId.value,
        name: screenName.value,
        canvasWidth: canvasWidth.value,
        canvasHeight: canvasHeight.value,
        backgroundConfig: JSON.stringify(background),
        globalStyle: JSON.stringify(globalStyle)
      })
      await ScreenApi.saveComponentBatch(screenId.value, components.value.map(_componentToVo))
      isDirty.value = false
    } finally {
      saving.value = false
    }
  }

  async function publish() {
    await save()
    if (!screenId.value) return
    await ScreenApi.publishScreen(screenId.value)
    screenStatus.value = 'published'
  }

  // ─── 内部转换 ────────────────────────────────────────────────────────────────

  function _voToComponent(vo: any): ScreenComponent | null {
    if (!vo) return null
    let extra = {}, style: StyleConfig = {}, chartConfig
    const animation = defaultAnimation()
    try { extra = JSON.parse(vo.config || '{}') } catch {}
    try {
      const sc = JSON.parse(vo.styleConfig || '{}')
      chartConfig = sc.chartConfig; delete sc.chartConfig; style = sc
    } catch {}
    try { Object.assign(animation, JSON.parse(vo.animationConfig || '{}')) } catch {}
    return {
      id: String(vo.id || uuidv4()),
      type: vo.componentType as ScreenComponentType,
      title: vo.title || '',
      pixel: { x: vo.posX || 0, y: vo.posY || 0, w: vo.width || 200, h: vo.height || 150, z: vo.zIndex || 1, rotation: vo.rotation },
      chartId: vo.chartId,
      chartConfig,
      style, animation, extra,
      locked: vo.locked, hidden: vo.hidden, groupId: vo.groupId
    }
  }

  function _componentToVo(c: ScreenComponent) {
    return {
      id: isNaN(Number(c.id)) ? undefined : Number(c.id),
      screenId: screenId.value!,
      componentType: c.type,
      chartId: c.chartId,
      title: c.title,
      posX: c.pixel.x, posY: c.pixel.y, width: c.pixel.w, height: c.pixel.h,
      zIndex: c.pixel.z, rotation: c.pixel.rotation,
      locked: c.locked, hidden: c.hidden, groupId: c.groupId,
      config: JSON.stringify(c.extra || {}),
      styleConfig: JSON.stringify({ ...c.style, chartConfig: c.chartConfig }),
      animationConfig: JSON.stringify(c.animation),
      ordinal: components.value.indexOf(c)
    }
  }

  function $reset() {
    screenId.value = null
    screenName.value = '未命名大屏'
    screenStatus.value = 'draft'
    components.value = []
    selectedIds.value = []
    zoom.value = 0.75
    isDirty.value = false
    history.clear()
    clipboard.clear()
    linkage.resetAllFilters()
  }

  return {
    screenId, screenName, screenStatus,
    canvasWidth, canvasHeight, background, globalStyle,
    components, selectedIds, selectedId, selectedComponents, selectedComponent,
    zoom, showRulers, showGuides, isDirty, saving,
    history, linkage,
    select, selectAll, deselectAll, selectByRect,
    addComponent, updateComponent, updateComponentStyle, updateComponentAnimation,
    moveComponent, moveMultiple, removeComponent, removeSelected, duplicateComponent,
    bringToFront, sendToBack, bringForward, sendBackward,
    alignSelected, distributeSelected,
    reorderComponents,
    copySelected, cutSelected, pasteFromClipboard,
    load, save, publish, $reset
  }
})
