<template>
  <div
    class="dashboard-canvas-outer"
    ref="canvasEl"
    @click.self="emit('deselect')"
  >
    <!-- 对齐参考线 -->
    <AlignmentGuides v-if="showGuides && draggingId" :guidelines="alignment.guidelines.value" />

    <!-- Grid 布局画布 -->
    <div class="canvas-grid" :style="gridStyle" @click.self="emit('deselect')">
      <WidgetItem
        v-for="widget in sortedWidgets"
        :key="widget.id"
        :widget="widget"
        :cell-w="cellW"
        :cell-h="layoutConfig.rowHeight"
        :cols="layoutConfig.cols"
        :selected="widget.id === selectedId"
        :snap-to-grid="snapToGrid"
        :global-style="globalStyle"
        @select="emit('select', widget.id)"
        @move="(grid) => emit('move', widget.id, grid)"
        @remove="emit('remove', widget.id)"
        @context-menu="(e) => emit('contextMenu', widget, e)"
        @drag-start="draggingId = widget.id"
        @drag-end="() => { draggingId = null; alignment.clear() }"
        @drag-move="(dx, dy) => onDragMove(widget.id, dx, dy)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import type { DashboardWidget, GridPosition, LayoutConfig, GlobalStyle } from '@/databi-core/types'
import { useAlignment } from '@/databi-core/composables/useAlignment'
import AlignmentGuides from './overlays/AlignmentGuides.vue'
import WidgetItem from './WidgetItem.vue'

const props = withDefaults(defineProps<{
  widgets: DashboardWidget[]
  layoutConfig: LayoutConfig
  globalStyle: GlobalStyle
  selectedId?: string | null
  zoom?: number
  showRulers?: boolean
  showGuides?: boolean
  snapToGrid?: boolean
}>(), {
  zoom: 1,
  showRulers: true,
  showGuides: true,
  snapToGrid: true
})

const emit = defineEmits<{
  select: [id: string]
  deselect: []
  move: [id: string, grid: Partial<GridPosition>]
  remove: [id: string]
  contextMenu: [widget: DashboardWidget, e: MouseEvent]
}>()

const canvasEl = ref<HTMLElement>()
const draggingId = ref<string | null>(null)
const alignment = useAlignment()

// 画布尺寸（用于标尺）
const canvasWidth = ref(1200)
const canvasHeight = ref(800)

// 实际单元格宽度（像素）
const cellW = computed(() => {
  if (!canvasEl.value) return 50
  const gap = props.layoutConfig.gap
  const totalGap = gap * (props.layoutConfig.cols - 1)
  return (canvasEl.value.clientWidth - totalGap) / props.layoutConfig.cols
})

const sortedWidgets = computed(() =>
  [...props.widgets].sort((a, b) => (a.grid.y - b.grid.y) || (a.grid.x - b.grid.x))
)

const canvasStyle = computed(() => ({
  transform: `scale(${props.zoom})`,
  transformOrigin: 'top left',
  position: 'relative' as const
}))

const gridStyle = computed(() => {
  const { cols, rowHeight, gap } = props.layoutConfig
  return {
    display: 'grid',
    gridTemplateColumns: `repeat(${cols}, 1fr)`,
    gridAutoRows: `${rowHeight}px`,
    gap: `${gap}px`,
    minHeight: '100%',
    padding: `${gap}px`
  }
})

// 拖拽中实时计算对齐线
function onDragMove(id: string, dx: number, dy: number) {
  if (!props.showGuides) return
  const w = props.widgets.find(w => w.id === id)
  if (!w) return

  // 将 grid 位置转换为像素位置
  const cw = cellW.value
  const ch = props.layoutConfig.rowHeight
  const gap = props.layoutConfig.gap
  const dragging = {
    x: (w.grid.x - 1) * (cw + gap) + dx,
    y: (w.grid.y - 1) * (ch + gap) + dy,
    w: w.grid.w * cw + (w.grid.w - 1) * gap,
    h: w.grid.h * ch + (w.grid.h - 1) * gap
  }
  const others = props.widgets
    .filter(ow => ow.id !== id)
    .map(ow => ({
      id: ow.id,
      left: (ow.grid.x - 1) * (cw + gap),
      top: (ow.grid.y - 1) * (ch + gap),
      right: (ow.grid.x - 1) * (cw + gap) + ow.grid.w * cw + (ow.grid.w - 1) * gap,
      bottom: (ow.grid.y - 1) * (ch + gap) + ow.grid.h * ch + (ow.grid.h - 1) * gap,
      cx: 0, cy: 0
    }))
    .map(o => ({ ...o, cx: (o.left + o.right) / 2, cy: (o.top + o.bottom) / 2 }))

  alignment.compute(dragging, others, false)
}

// 观察画布尺寸变化
const ro = new ResizeObserver(() => {
  if (canvasEl.value) {
    canvasWidth.value = canvasEl.value.clientWidth
    canvasHeight.value = canvasEl.value.clientHeight
  }
})

onMounted(() => { if (canvasEl.value) ro.observe(canvasEl.value) })
onUnmounted(() => ro.disconnect())
</script>

<style scoped>
.dashboard-canvas-outer {
  position: relative;
  width: 100%;
  min-height: 100%;
  background: v-bind('globalStyle.chartBgColor || "#f8f9fc"');
  background-image: radial-gradient(#e0e4ef 1px, transparent 1px);
  background-size: 20px 20px;
}

.canvas-grid {
  box-sizing: border-box;
  position: relative;
  z-index: 1;
  /* 把点状背景遮住，露出干净的白色画布区域 */
  background: v-bind('globalStyle.chartBgColor || "#ffffff"');
  min-height: 600px;
}
</style>
