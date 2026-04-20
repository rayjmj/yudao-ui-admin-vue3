<template>
  <!-- 单个 Widget 包装器：处理选中、拖拽手柄、缩放手柄、右键菜单 -->
  <div
    :data-widget-id="widget.id"
    class="widget-item"
    :class="{
      'is-selected': selected,
      'is-locked': widget.locked,
      'is-hidden': widget.hidden,
      'is-chart': isChartType
    }"
    :style="itemStyle"
    @mousedown.left="onDragStart"
    @click.stop="emit('select')"
    @contextmenu.stop.prevent="(e) => emit('contextMenu', e)"
  >
    <!-- Widget 内容 -->
    <div class="widget-body">
      <component
        :is="getWidgetComponent(widget.type)"
        :widget="widget"
        :global-style="globalStyle"
        style="width:100%;height:100%"
      />
    </div>

    <!-- 标题 overlay（设计器内） -->
    <div v-if="selected" class="widget-title-bar">
      <el-icon><DragIcon /></el-icon>
      <span>{{ widget.title || getWidgetDefOrDefault(widget.type).label }}</span>
    </div>

    <!-- 选中边框 + 缩放手柄（仅选中时显示） -->
    <template v-if="selected && !widget.locked">
      <div
        v-for="handle in RESIZE_HANDLES"
        :key="handle"
        :class="`resize-handle resize-handle--${handle}`"
        @mousedown.stop="onResizeStart(handle as any, $event)"
      ></div>
    </template>

    <!-- 锁定图标 -->
    <div v-if="widget.locked" class="locked-badge">
      <el-icon><Lock /></el-icon>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Lock } from '@element-plus/icons-vue'
import type { DashboardWidget, GridPosition, LayoutConfig, GlobalStyle } from '@/databi-core/types'
import { getWidgetDefOrDefault } from '@/databi-core/registry/WidgetRegistry'
import { isChartWidgetType } from '@/views/databi/components/widgetTypes'

// Widget 组件映射
import ChartWidget from './widgets/ChartWidget.vue'
import FilterWidget from './widgets/FilterWidget.vue'
import TextWidget from './widgets/TextWidget.vue'
import ImageWidget from './widgets/ImageWidget.vue'
import VideoWidget from './widgets/VideoWidget.vue'
import IframeWidget from './widgets/IframeWidget.vue'
import TabWidget from './widgets/TabWidget.vue'
import DecorationWidget from './widgets/DecorationWidget.vue'
import CardWidget from './widgets/CardWidget.vue'

const WIDGET_MAP: Record<string, any> = {
  'chart': ChartWidget, 'chart-table': ChartWidget, 'chart-card': ChartWidget, 'chart-map': ChartWidget,
  'filter': FilterWidget, 'filter-input': FilterWidget, 'filter-date': FilterWidget, 'filter-number': FilterWidget,
  'text': TextWidget, 'text-marquee': TextWidget, 'rich-text': TextWidget,
  'image': ImageWidget, 'video': VideoWidget, 'iframe': IframeWidget,
  'tab': TabWidget, 'canvas-board': CardWidget,
  'decoration': DecorationWidget, 'decoration-divider': DecorationWidget
}

function getWidgetComponent(type: string) {
  return WIDGET_MAP[type] || ChartWidget
}

const RESIZE_HANDLES = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw']

const props = defineProps<{
  widget: DashboardWidget
  cellW: number
  cellH: number
  cols: number
  selected: boolean
  snapToGrid: boolean
  globalStyle: GlobalStyle
}>()

const emit = defineEmits<{
  select: []
  move: [grid: Partial<GridPosition>]
  remove: []
  contextMenu: [e: MouseEvent]
  dragStart: []
  dragMove: [dx: number, dy: number]
  dragEnd: []
}>()

const isChartType = computed(() => isChartWidgetType(props.widget.type))

const itemStyle = computed(() => ({
  gridColumn: `${props.widget.grid.x} / span ${props.widget.grid.w}`,
  gridRow: `${props.widget.grid.y} / span ${props.widget.grid.h}`,
  opacity: props.widget.hidden ? 0.3 : 1,
  cursor: props.widget.locked ? 'default' : 'grab',
}))

// 拖拽（mousedown 在 widget 上，mousemove/mouseup 全局监听）
let startX = 0, startY = 0, isDragging = false

function onDragStart(e: MouseEvent) {
  if (props.widget.locked || e.button !== 0) return
  e.preventDefault()
  startX = e.clientX
  startY = e.clientY
  isDragging = false
  emit('select')

  const onMove = (ev: MouseEvent) => {
    const dx = ev.clientX - startX
    const dy = ev.clientY - startY
    if (!isDragging && (Math.abs(dx) > 3 || Math.abs(dy) > 3)) {
      isDragging = true
      emit('dragStart')
    }
    if (isDragging) {
      emit('dragMove', dx, dy)
    }
  }

  const onUp = (ev: MouseEvent) => {
    document.removeEventListener('mousemove', onMove, true)
    document.removeEventListener('mouseup', onUp, true)
    if (!isDragging) return
    const dx = ev.clientX - startX
    const dy = ev.clientY - startY

    // 转换为 grid delta
    const gap = 8 // TODO: 从 layoutConfig 取
    const colDelta = props.snapToGrid ? Math.round(dx / (props.cellW + gap)) : 0
    const rowDelta = props.snapToGrid ? Math.round(dy / (props.cellH + gap)) : 0

    if (colDelta !== 0 || rowDelta !== 0) {
      const newX = Math.max(1, Math.min(props.widget.grid.x + colDelta, props.cols - props.widget.grid.w + 1))
      const newY = Math.max(1, props.widget.grid.y + rowDelta)
      emit('move', { x: newX, y: newY })
    }
    emit('dragEnd')
    isDragging = false
  }

  document.addEventListener('mousemove', onMove, true)
  document.addEventListener('mouseup', onUp, true)
}

// 缩放
function onResizeStart(handle: string, e: MouseEvent) {
  e.preventDefault()
  e.stopPropagation()
  const startX = e.clientX, startY = e.clientY
  const { w, h } = props.widget.grid
  const gap = 8

  const onMove = (ev: MouseEvent) => {
    const dx = ev.clientX - startX
    const dy = ev.clientY - startY
    let newW = w, newH = h, newX = props.widget.grid.x, newY = props.widget.grid.y

    if (handle.includes('e')) newW = Math.max(1, w + Math.round(dx / (props.cellW + gap)))
    if (handle.includes('s')) newH = Math.max(1, h + Math.round(dy / (props.cellH + gap)))
    if (handle.includes('w')) {
      const dw = -Math.round(dx / (props.cellW + gap))
      newW = Math.max(1, w + dw)
      newX = props.widget.grid.x - dw
    }
    if (handle.includes('n')) {
      const dh = -Math.round(dy / (props.cellH + gap))
      newH = Math.max(1, h + dh)
      newY = props.widget.grid.y - dh
    }

    emit('move', {
      x: Math.max(1, newX),
      y: Math.max(1, newY),
      w: Math.min(newW, props.cols - newX + 1),
      h: Math.max(1, newH)
    })
  }

  const onUp = () => {
    document.removeEventListener('mousemove', onMove, true)
    document.removeEventListener('mouseup', onUp, true)
  }

  document.addEventListener('mousemove', onMove, true)
  document.addEventListener('mouseup', onUp, true)
}

const DragIcon = { template: '<svg viewBox="0 0 16 16" width="12" height="12"><circle cx="5" cy="4" r="1.5" fill="currentColor"/><circle cx="11" cy="4" r="1.5" fill="currentColor"/><circle cx="5" cy="8" r="1.5" fill="currentColor"/><circle cx="11" cy="8" r="1.5" fill="currentColor"/><circle cx="5" cy="12" r="1.5" fill="currentColor"/><circle cx="11" cy="12" r="1.5" fill="currentColor"/></svg>' }
</script>

<style scoped lang="scss">
.widget-item {
  position: relative;
  overflow: hidden;
  transition: box-shadow 0.15s;

  &:hover:not(.is-locked) {
    box-shadow: 0 0 0 1px #5470c6;
  }

  &.is-selected {
    z-index: 10;
    box-shadow: 0 0 0 2px #5470c6;
  }

  &.is-locked { cursor: default !important; }

  &.is-hidden { opacity: 0.3; }
}

.widget-body {
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.widget-title-bar {
  position: absolute;
  top: -22px;
  left: 0;
  z-index: 20;
  display: flex;
  padding: 2px 8px;
  font-size: 11px;
  color: #fff;
  white-space: nowrap;
  pointer-events: none;
  background: #5470c6;
  border-radius: 2px 2px 0 0;
  align-items: center;
  gap: 4px;
}

.resize-handle {
  position: absolute;
  z-index: 20;
  width: 8px;
  height: 8px;
  background: #fff;
  border: 1.5px solid #5470c6;
  border-radius: 1px;

  &--n  { top: -4px; left: 50%; cursor: n-resize; transform: translateX(-50%); }

  &--s  { bottom: -4px; left: 50%; cursor: s-resize; transform: translateX(-50%); }

  &--e  { top: 50%; right: -4px; cursor: e-resize; transform: translateY(-50%); }

  &--w  { top: 50%; left: -4px; cursor: w-resize; transform: translateY(-50%); }

  &--ne { top: -4px; right: -4px; cursor: ne-resize; }

  &--nw { top: -4px; left: -4px; cursor: nw-resize; }

  &--se { right: -4px; bottom: -4px; cursor: se-resize; }

  &--sw { bottom: -4px; left: -4px; cursor: sw-resize; }
}

.locked-badge {
  position: absolute;
  top: 4px;
  right: 4px;
  font-size: 12px;
  color: #909399;
  pointer-events: none;
}
</style>
