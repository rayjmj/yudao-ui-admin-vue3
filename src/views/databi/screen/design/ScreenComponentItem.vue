<template>
  <!-- 大屏单个组件包装：绝对像素 + 拖拽 + 8向缩放手柄 + 旋转 -->
  <div
    class="screen-component-item"
    :class="{
      'is-selected': selected,
      'is-multi': multiSelected,
      'is-locked': component.locked,
      'is-hidden': component.hidden
    }"
    :style="itemStyle"
    @pointerdown.left.stop="onDragStart"
    @click.stop="emit('select', false)"
    @contextmenu.stop.prevent="(e) => emit('contextMenu', e)"
  >
    <!-- 组件内容 -->
    <div class="component-body">
      <component
        :is="getComponent(component.type)"
        :component="component"
        :dark="true"
        style="width:100%;height:100%"
      />
    </div>

    <!-- 选中标题 -->
    <div v-if="selected" class="component-label">{{ component.title }}</div>

    <!-- 缩放手柄 -->
    <template v-if="selected && !component.locked">
      <div
        v-for="h in HANDLES"
        :key="h"
        :class="`resize-handle resize-handle--${h}`"
        @pointerdown.stop="onResizeStart(h, $event)"
      ></div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { ScreenComponent, PixelPosition, ScreenComponentType } from '@/databi-core/types'
import ChartDispatcher from '@/databi-core/renderers/ChartDispatcher.vue'

// 从 screen 组件目录或复用 dashboard widgets
const COMP_MAP: Partial<Record<ScreenComponentType, any>> = {
  'chart': { template: '<ChartDispatcher v-bind="chartProps" />', components: { ChartDispatcher } },
  // 其他组件类型在这里注册（复用 dashboard widgets，传 dark=true）
}

function getComponent(type: ScreenComponentType): any {
  return COMP_MAP[type] || { template: `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,0.3);font-size:12px">{{ type }}</div>`, props: ['component', 'dark'] }
}

const HANDLES = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw']

const props = defineProps<{
  component: ScreenComponent
  zoom: number
  selected: boolean
  multiSelected: boolean
}>()

const emit = defineEmits<{
  select: [multi: boolean]
  move: [pixel: Partial<PixelPosition>]
  resize: [pixel: Partial<PixelPosition>]
  contextMenu: [e: MouseEvent]
  dragStart: []
  dragMove: [dx: number, dy: number]
  dragEnd: []
}>()

const itemStyle = computed(() => ({
  position: 'absolute' as const,
  left: props.component.pixel.x + 'px',
  top: props.component.pixel.y + 'px',
  width: props.component.pixel.w + 'px',
  height: props.component.pixel.h + 'px',
  zIndex: props.component.pixel.z,
  transform: props.component.pixel.rotation ? `rotate(${props.component.pixel.rotation}deg)` : undefined,
  opacity: props.component.hidden ? 0.25 : 1,
  cursor: props.component.locked ? 'default' : 'move',
  // 动画
  animation: getAnimation()
}))

function getAnimation() {
  const anim = props.component.animation
  if (!anim?.enterType || anim.enterType === 'none') return undefined
  return `${anim.enterType} ${anim.enterDuration || 500}ms ease ${anim.enterDelay || 0}ms both`
}

// 拖拽
function onDragStart(e: PointerEvent) {
  if (props.component.locked) return
  e.preventDefault()
  const startX = e.clientX, startY = e.clientY
  let moved = false
  emit('select', e.shiftKey || e.ctrlKey || e.metaKey)

  const onMove = (ev: PointerEvent) => {
    const dx = (ev.clientX - startX) / props.zoom
    const dy = (ev.clientY - startY) / props.zoom
    if (!moved && (Math.abs(dx) > 2 || Math.abs(dy) > 2)) {
      moved = true
      emit('dragStart')
    }
    if (moved) emit('dragMove', dx, dy)
  }

  const onUp = (ev: PointerEvent) => {
    document.removeEventListener('pointermove', onMove, true)
    document.removeEventListener('pointerup', onUp, true)
    if (!moved) return
    const dx = (ev.clientX - startX) / props.zoom
    const dy = (ev.clientY - startY) / props.zoom
    emit('move', {
      x: Math.max(0, Math.round(props.component.pixel.x + dx)),
      y: Math.max(0, Math.round(props.component.pixel.y + dy))
    })
    emit('dragEnd')
  }

  document.addEventListener('pointermove', onMove, true)
  document.addEventListener('pointerup', onUp, true)
}

// 缩放
function onResizeStart(handle: string, e: PointerEvent) {
  e.preventDefault()
  const startX = e.clientX, startY = e.clientY
  const { x, y, w, h } = props.component.pixel
  const MIN = 10

  const onMove = (ev: PointerEvent) => {
    const rdx = (ev.clientX - startX) / props.zoom
    const rdy = (ev.clientY - startY) / props.zoom
    let nx = x, ny = y, nw = w, nh = h

    if (handle.includes('e')) nw = Math.max(MIN, w + rdx)
    if (handle.includes('s')) nh = Math.max(MIN, h + rdy)
    if (handle.includes('w')) { nw = Math.max(MIN, w - rdx); nx = x + rdx }
    if (handle.includes('n')) { nh = Math.max(MIN, h - rdy); ny = y + rdy }

    emit('resize', { x: Math.round(nx), y: Math.round(ny), w: Math.round(nw), h: Math.round(nh) })
  }

  const onUp = () => {
    document.removeEventListener('pointermove', onMove, true)
    document.removeEventListener('pointerup', onUp, true)
  }

  document.addEventListener('pointermove', onMove, true)
  document.addEventListener('pointerup', onUp, true)
}
</script>

<style scoped lang="scss">
.screen-component-item {
  overflow: hidden;
  pointer-events: all;
  box-sizing: border-box;

  &:hover:not(.is-locked) { outline: 1px dashed rgb(255 255 255 / 30%); }

  &.is-selected { outline: 2px solid #5470c6; }

  &.is-multi { outline: 1px solid #91cc75; }
}

.component-body {
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.component-label {
  position: absolute;
  top: -20px;
  left: 0;
  z-index: 10;
  padding: 1px 6px;
  font-size: 11px;
  color: #fff;
  white-space: nowrap;
  pointer-events: none;
  background: #5470c6;
  border-radius: 2px;
}

.resize-handle {
  position: absolute;
  z-index: 20;
  width: 8px;
  height: 8px;
  background: #5470c6;
  border: 1.5px solid #fff;
  border-radius: 1px;

  &--n {
    top: -4px;
    left: 50%;
    cursor: n-resize;
    transform: translateX(-50%);
  }

  &--s {
    bottom: -4px;
    left: 50%;
    cursor: s-resize;
    transform: translateX(-50%);
  }

  &--e {
    top: 50%;
    right: -4px;
    cursor: e-resize;
    transform: translateY(-50%);
  }

  &--w {
    top: 50%;
    left: -4px;
    cursor: w-resize;
    transform: translateY(-50%);
  }

  &--ne {
    top: -4px;
    right: -4px;
    cursor: ne-resize;
  }

  &--nw {
    top: -4px;
    left: -4px;
    cursor: nw-resize;
  }

  &--se {
    right: -4px;
    bottom: -4px;
    cursor: se-resize;
  }

  &--sw {
    bottom: -4px;
    left: -4px;
    cursor: sw-resize;
  }
}
</style>
