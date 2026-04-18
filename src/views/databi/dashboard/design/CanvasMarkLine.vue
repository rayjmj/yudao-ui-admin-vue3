<template>
  <div class="ybi-mark-lines">
    <div
      v-for="line in visibleLines"
      :key="line.key"
      class="ybi-mark-line"
      :class="`ybi-mark-line--${line.direction}`"
      :style="line.style"
    ></div>
  </div>
</template>

<script setup lang="ts">
interface DraggingWidget {
  id: number | string
  left: number
  top: number
  width: number
  height: number
}

interface WidgetRect {
  id: number | string
  left: number
  top: number
  width: number
  height: number
}

interface MarkLine {
  key: string
  direction: 'horizontal' | 'vertical'
  style: Record<string, string>
}

const props = withDefaults(
  defineProps<{
    draggingWidget: DraggingWidget | null
    allWidgets: any[]
    threshold?: number
  }>(),
  { threshold: 5 }
)

/**
 * Get the bounding rect of a widget from its DOM element.
 * Falls back to grid position estimation if element is not found.
 */
function getWidgetRects(): WidgetRect[] {
  const rects: WidgetRect[] = []
  for (const w of props.allWidgets) {
    if (props.draggingWidget && w.id === props.draggingWidget.id) continue
    const el = document.querySelector(`[data-widget-id="${w.id}"]`) as HTMLElement | null
    if (el) {
      const r = el.getBoundingClientRect()
      rects.push({ id: w.id, left: r.left, top: r.top, width: r.width, height: r.height })
    }
  }
  return rects
}

const visibleLines = computed<MarkLine[]>(() => {
  const dw = props.draggingWidget
  if (!dw) return []

  const others = getWidgetRects()
  if (others.length === 0) return []

  const lines: MarkLine[] = []
  const thresh = props.threshold

  const dLeft = dw.left
  const dRight = dw.left + dw.width
  const dTop = dw.top
  const dBottom = dw.top + dw.height
  const dCenterX = dw.left + dw.width / 2
  const dCenterY = dw.top + dw.height / 2

  for (const other of others) {
    const oLeft = other.left
    const oRight = other.left + other.width
    const oTop = other.top
    const oBottom = other.top + other.height
    const oCenterX = other.left + other.width / 2
    const oCenterY = other.top + other.height / 2

    // Horizontal alignments (produce horizontal guide lines)
    // top-top
    if (Math.abs(dTop - oTop) <= thresh) {
      lines.push(makeHLine(`h-tt-${other.id}`, oTop, dLeft, oLeft))
    }
    // top-bottom
    if (Math.abs(dTop - oBottom) <= thresh) {
      lines.push(makeHLine(`h-tb-${other.id}`, oBottom, dLeft, oLeft))
    }
    // bottom-top
    if (Math.abs(dBottom - oTop) <= thresh) {
      lines.push(makeHLine(`h-bt-${other.id}`, oTop, dLeft, oLeft))
    }
    // bottom-bottom
    if (Math.abs(dBottom - oBottom) <= thresh) {
      lines.push(makeHLine(`h-bb-${other.id}`, oBottom, dLeft, oLeft))
    }
    // vertical center
    if (Math.abs(dCenterY - oCenterY) <= thresh) {
      lines.push(makeHLine(`h-vc-${other.id}`, oCenterY, dLeft, oLeft))
    }

    // Vertical alignments (produce vertical guide lines)
    // left-left
    if (Math.abs(dLeft - oLeft) <= thresh) {
      lines.push(makeVLine(`v-ll-${other.id}`, oLeft, dTop, oTop))
    }
    // left-right
    if (Math.abs(dLeft - oRight) <= thresh) {
      lines.push(makeVLine(`v-lr-${other.id}`, oRight, dTop, oTop))
    }
    // right-left
    if (Math.abs(dRight - oLeft) <= thresh) {
      lines.push(makeVLine(`v-rl-${other.id}`, oLeft, dTop, oTop))
    }
    // right-right
    if (Math.abs(dRight - oRight) <= thresh) {
      lines.push(makeVLine(`v-rr-${other.id}`, oRight, dTop, oTop))
    }
    // horizontal center
    if (Math.abs(dCenterX - oCenterX) <= thresh) {
      lines.push(makeVLine(`v-hc-${other.id}`, oCenterX, dTop, oTop))
    }
  }

  return lines
})

function makeHLine(key: string, y: number, x1: number, x2: number): MarkLine {
  const left = Math.min(x1, x2)
  const width = Math.abs(x2 - x1) + 200
  return {
    key,
    direction: 'horizontal',
    style: {
      top: `${y}px`,
      left: `${left - 50}px`,
      width: `${width}px`
    }
  }
}

function makeVLine(key: string, x: number, y1: number, y2: number): MarkLine {
  const top = Math.min(y1, y2)
  const height = Math.abs(y2 - y1) + 200
  return {
    key,
    direction: 'vertical',
    style: {
      left: `${x}px`,
      top: `${top - 50}px`,
      height: `${height}px`
    }
  }
}
</script>

<style scoped lang="scss">
.ybi-mark-lines {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 999;
}

.ybi-mark-line {
  position: absolute;

  &--horizontal {
    height: 0;
    border-top: 1px dashed #3370ff;
  }

  &--vertical {
    width: 0;
    border-left: 1px dashed #3370ff;
  }
}
</style>
