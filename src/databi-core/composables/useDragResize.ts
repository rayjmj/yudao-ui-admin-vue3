/**
 * 拖拽/缩放 Composable
 * 使用 Pointer Events API（比 mouse events 更统一，支持触摸）
 * 用于 Dashboard CSS Grid 和 Screen 绝对定位两种布局
 */

import { ref, onUnmounted, type Ref } from 'vue'

export type ResizeHandle = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw'

export interface DragState {
  dragging: boolean
  startX: number
  startY: number
  currentX: number
  currentY: number
  dx: number
  dy: number
}

export interface ResizeState {
  resizing: boolean
  handle: ResizeHandle | null
  startX: number
  startY: number
  startW: number
  startH: number
  startLeft: number
  startTop: number
}

/**
 * 绝对像素拖拽（大屏用）
 */
export function usePixelDrag(options: {
  onDragStart?: (id: string, e: PointerEvent) => void
  onDragMove?: (id: string, dx: number, dy: number) => void
  onDragEnd?: (id: string, dx: number, dy: number) => void
}) {
  const draggingId = ref<string | null>(null)
  const startPos = ref({ x: 0, y: 0 })
  const lastDelta = ref({ dx: 0, dy: 0 })

  function startDrag(id: string, e: PointerEvent) {
    if (e.button !== 0) return
    e.preventDefault()
    e.stopPropagation()
    draggingId.value = id
    startPos.value = { x: e.clientX, y: e.clientY }
    lastDelta.value = { dx: 0, dy: 0 }
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
    options.onDragStart?.(id, e)
  }

  function onPointerMove(e: PointerEvent) {
    if (!draggingId.value) return
    const dx = e.clientX - startPos.value.x
    const dy = e.clientY - startPos.value.y
    lastDelta.value = { dx, dy }
    options.onDragMove?.(draggingId.value, dx, dy)
  }

  function onPointerUp(e: PointerEvent) {
    if (!draggingId.value) return
    options.onDragEnd?.(draggingId.value, lastDelta.value.dx, lastDelta.value.dy)
    draggingId.value = null
  }

  // 挂载到 document（capture phase 确保不被其他事件拦截）
  document.addEventListener('pointermove', onPointerMove, true)
  document.addEventListener('pointerup', onPointerUp, true)

  onUnmounted(() => {
    document.removeEventListener('pointermove', onPointerMove, true)
    document.removeEventListener('pointerup', onPointerUp, true)
  })

  return { draggingId, startDrag }
}

/**
 * 绝对像素缩放（大屏用）
 */
export function usePixelResize(options: {
  onResizeStart?: (id: string, handle: ResizeHandle) => void
  onResizeMove?: (id: string, handle: ResizeHandle, dw: number, dh: number, dx: number, dy: number) => void
  onResizeEnd?: (id: string, handle: ResizeHandle, dw: number, dh: number, dx: number, dy: number) => void
}) {
  const resizingId = ref<string | null>(null)
  const resizingHandle = ref<ResizeHandle | null>(null)
  const startPos = ref({ x: 0, y: 0 })
  const lastDelta = ref({ dw: 0, dh: 0, dx: 0, dy: 0 })

  function startResize(id: string, handle: ResizeHandle, e: PointerEvent) {
    e.preventDefault()
    e.stopPropagation()
    resizingId.value = id
    resizingHandle.value = handle
    startPos.value = { x: e.clientX, y: e.clientY }
    lastDelta.value = { dw: 0, dh: 0, dx: 0, dy: 0 }
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
    options.onResizeStart?.(id, handle)
  }

  function onPointerMove(e: PointerEvent) {
    if (!resizingId.value || !resizingHandle.value) return
    const rawDx = e.clientX - startPos.value.x
    const rawDy = e.clientY - startPos.value.y
    const handle = resizingHandle.value

    let dw = 0, dh = 0, dx = 0, dy = 0

    if (handle.includes('e')) dw = rawDx
    if (handle.includes('s')) dh = rawDy
    if (handle.includes('w')) { dw = -rawDx; dx = rawDx }
    if (handle.includes('n')) { dh = -rawDy; dy = rawDy }

    lastDelta.value = { dw, dh, dx, dy }
    options.onResizeMove?.(resizingId.value, handle, dw, dh, dx, dy)
  }

  function onPointerUp() {
    if (!resizingId.value || !resizingHandle.value) return
    const { dw, dh, dx, dy } = lastDelta.value
    options.onResizeEnd?.(resizingId.value, resizingHandle.value, dw, dh, dx, dy)
    resizingId.value = null
    resizingHandle.value = null
  }

  document.addEventListener('pointermove', onPointerMove, true)
  document.addEventListener('pointerup', onPointerUp, true)

  onUnmounted(() => {
    document.removeEventListener('pointermove', onPointerMove, true)
    document.removeEventListener('pointerup', onPointerUp, true)
  })

  return { resizingId, resizingHandle, startResize }
}

/**
 * CSS Grid 拖拽（仪表盘用）
 * 将像素 delta 转换为网格单元 delta
 */
export function useGridDrag(options: {
  cellW: Ref<number>    // 单个网格列宽（px）
  cellH: number          // 单个网格行高（px）
  cols: number
  onDragStart?: (id: string) => void
  onDragMove?: (id: string, colDelta: number, rowDelta: number) => void
  onDragEnd?: (id: string, colDelta: number, rowDelta: number) => void
}) {
  const draggingId = ref<string | null>(null)
  const startPos = ref({ x: 0, y: 0 })
  const lastGridDelta = ref({ col: 0, row: 0 })

  function startDrag(id: string, e: PointerEvent) {
    if (e.button !== 0) return
    e.preventDefault()
    e.stopPropagation()
    draggingId.value = id
    startPos.value = { x: e.clientX, y: e.clientY }
    lastGridDelta.value = { col: 0, row: 0 }
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
    options.onDragStart?.(id)
  }

  function onPointerMove(e: PointerEvent) {
    if (!draggingId.value) return
    const dx = e.clientX - startPos.value.x
    const dy = e.clientY - startPos.value.y
    const colDelta = Math.round(dx / options.cellW.value)
    const rowDelta = Math.round(dy / options.cellH)
    if (colDelta !== lastGridDelta.value.col || rowDelta !== lastGridDelta.value.row) {
      lastGridDelta.value = { col: colDelta, row: rowDelta }
      options.onDragMove?.(draggingId.value, colDelta, rowDelta)
    }
  }

  function onPointerUp() {
    if (!draggingId.value) return
    options.onDragEnd?.(draggingId.value, lastGridDelta.value.col, lastGridDelta.value.row)
    draggingId.value = null
  }

  document.addEventListener('pointermove', onPointerMove, true)
  document.addEventListener('pointerup', onPointerUp, true)

  onUnmounted(() => {
    document.removeEventListener('pointermove', onPointerMove, true)
    document.removeEventListener('pointerup', onPointerUp, true)
  })

  return { draggingId, startDrag }
}

/**
 * CSS Grid 缩放（仪表盘用）
 */
export function useGridResize(options: {
  cellW: Ref<number>
  cellH: number
  minW?: number
  minH?: number
  onResizeStart?: (id: string) => void
  onResizeMove?: (id: string, colSpanDelta: number, rowSpanDelta: number) => void
  onResizeEnd?: (id: string, colSpanDelta: number, rowSpanDelta: number) => void
}) {
  const resizingId = ref<string | null>(null)
  const startPos = ref({ x: 0, y: 0 })
  const lastSpanDelta = ref({ col: 0, row: 0 })

  function startResize(id: string, e: PointerEvent) {
    e.preventDefault()
    e.stopPropagation()
    resizingId.value = id
    startPos.value = { x: e.clientX, y: e.clientY }
    lastSpanDelta.value = { col: 0, row: 0 }
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
    options.onResizeStart?.(id)
  }

  function onPointerMove(e: PointerEvent) {
    if (!resizingId.value) return
    const dx = e.clientX - startPos.value.x
    const dy = e.clientY - startPos.value.y
    const colDelta = Math.round(dx / options.cellW.value)
    const rowDelta = Math.round(dy / options.cellH)
    if (colDelta !== lastSpanDelta.value.col || rowDelta !== lastSpanDelta.value.row) {
      lastSpanDelta.value = { col: colDelta, row: rowDelta }
      options.onResizeMove?.(resizingId.value, colDelta, rowDelta)
    }
  }

  function onPointerUp() {
    if (!resizingId.value) return
    options.onResizeEnd?.(resizingId.value, lastSpanDelta.value.col, lastSpanDelta.value.row)
    resizingId.value = null
  }

  document.addEventListener('pointermove', onPointerMove, true)
  document.addEventListener('pointerup', onPointerUp, true)

  onUnmounted(() => {
    document.removeEventListener('pointermove', onPointerMove, true)
    document.removeEventListener('pointerup', onPointerUp, true)
  })

  return { resizingId, startResize }
}

/**
 * 橡皮筋框选（大屏多选用）
 */
export interface SelectionRect { x: number; y: number; w: number; h: number }

export function useRubberBand(options: {
  onSelectionEnd?: (rect: SelectionRect) => void
}) {
  const active = ref(false)
  const rect = ref<SelectionRect>({ x: 0, y: 0, w: 0, h: 0 })
  let startX = 0, startY = 0

  function startSelection(e: PointerEvent, containerEl: HTMLElement) {
    if (e.button !== 0) return
    const containerRect = containerEl.getBoundingClientRect()
    startX = e.clientX - containerRect.left
    startY = e.clientY - containerRect.top
    rect.value = { x: startX, y: startY, w: 0, h: 0 }
    active.value = true
  }

  function onPointerMove(e: PointerEvent, containerEl: HTMLElement) {
    if (!active.value) return
    const containerRect = containerEl.getBoundingClientRect()
    const cx = e.clientX - containerRect.left
    const cy = e.clientY - containerRect.top
    rect.value = {
      x: Math.min(startX, cx),
      y: Math.min(startY, cy),
      w: Math.abs(cx - startX),
      h: Math.abs(cy - startY)
    }
  }

  function endSelection() {
    if (!active.value) return
    active.value = false
    if (rect.value.w > 5 && rect.value.h > 5) {
      options.onSelectionEnd?.(rect.value)
    }
  }

  return { active, rect, startSelection, onPointerMove, endSelection }
}
