/**
 * 对齐辅助线计算
 * 给定拖拽中的元素位置，计算与其他元素的对齐线
 */
import { ref } from 'vue'

export interface BoundingBox { id: string; left: number; top: number; right: number; bottom: number; cx: number; cy: number }
export interface GuideLine { type: 'v' | 'h'; pos: number; label?: string }

export function useAlignment() {
  const guidelines = ref<GuideLine[]>([])
  const SNAP_THRESHOLD = 5  // px

  /**
   * 计算对齐线（每次拖拽 move 调用）
   * @param dragging 当前拖拽元素的 BBox
   * @param others   其他所有元素的 BBox
   * @param snap     是否吸附修正坐标
   */
  function compute(
    dragging: { x: number; y: number; w: number; h: number },
    others: BoundingBox[],
    snap = true
  ): { guides: GuideLine[]; snappedX: number; snappedY: number } {
    const left = dragging.x
    const top = dragging.y
    const right = left + dragging.w
    const bottom = top + dragging.h
    const cx = left + dragging.w / 2
    const cy = top + dragging.h / 2

    const vLines: GuideLine[] = []
    const hLines: GuideLine[] = []
    let snappedX = dragging.x
    let snappedY = dragging.y

    for (const other of others) {
      // 垂直线（左/右/中对齐）
      const vCandidates = [
        { pos: other.left,  myEdge: left,  delta: left - other.left },
        { pos: other.left,  myEdge: right, delta: right - other.left },
        { pos: other.right, myEdge: left,  delta: left - other.right },
        { pos: other.right, myEdge: right, delta: right - other.right },
        { pos: other.cx,    myEdge: cx,    delta: cx - other.cx },
      ]
      for (const c of vCandidates) {
        if (Math.abs(c.delta) < SNAP_THRESHOLD) {
          vLines.push({ type: 'v', pos: c.pos })
          if (snap) {
            snappedX = c.pos - (c.myEdge - left)
          }
        }
      }

      // 水平线（上/下/中对齐）
      const hCandidates = [
        { pos: other.top,    myEdge: top,    delta: top - other.top },
        { pos: other.top,    myEdge: bottom, delta: bottom - other.top },
        { pos: other.bottom, myEdge: top,    delta: top - other.bottom },
        { pos: other.bottom, myEdge: bottom, delta: bottom - other.bottom },
        { pos: other.cy,     myEdge: cy,     delta: cy - other.cy },
      ]
      for (const c of hCandidates) {
        if (Math.abs(c.delta) < SNAP_THRESHOLD) {
          hLines.push({ type: 'h', pos: c.pos })
          if (snap) {
            snappedY = c.pos - (c.myEdge - top)
          }
        }
      }
    }

    // 去重
    const seen = new Set<string>()
    const guides: GuideLine[] = []
    for (const g of [...vLines, ...hLines]) {
      const key = `${g.type}-${g.pos}`
      if (!seen.has(key)) { seen.add(key); guides.push(g) }
    }

    guidelines.value = guides
    return { guides, snappedX, snappedY }
  }

  function clear() { guidelines.value = [] }

  return { guidelines, compute, clear }
}

/**
 * 从 DOM 元素读取组件的像素 BBox（大屏 absolute 布局用）
 */
export function getComponentBBoxFromDom(el: HTMLElement): Omit<BoundingBox, 'id'> | null {
  const rect = el.getBoundingClientRect()
  if (!rect.width && !rect.height) return null
  return {
    left: parseFloat(el.style.left) || 0,
    top: parseFloat(el.style.top) || 0,
    right: (parseFloat(el.style.left) || 0) + rect.width,
    bottom: (parseFloat(el.style.top) || 0) + rect.height,
    cx: (parseFloat(el.style.left) || 0) + rect.width / 2,
    cy: (parseFloat(el.style.top) || 0) + rect.height / 2,
  }
}
