<template>
  <div class="screen-canvas-wrapper" :class="{ 'no-rulers': !showRuler }" ref="wrapperRef" @wheel="handleWheel">
    <!-- 缩放控制器 -->
    <div class="zoom-controls">
      <el-button-group>
        <el-button size="small" @click="zoomOut"><Icon icon="ep:minus" /></el-button>
        <el-button size="small" @click="zoomFit">适应</el-button>
        <el-button size="small" @click="zoomIn"><Icon icon="ep:plus" /></el-button>
      </el-button-group>
      <span class="zoom-text">{{ Math.round(zoom * 100) }}%</span>
    </div>

    <!-- 标尺 - 顶部 -->
    <div v-if="showRuler" class="ruler ruler-horizontal" :style="{ paddingLeft: rulerOffset + 'px' }">
      <canvas ref="hRulerRef" :width="rulerHWidth" height="20" ></canvas>
    </div>

    <!-- 标尺 - 左侧 -->
    <div v-if="showRuler" class="ruler ruler-vertical" :style="{ paddingTop: rulerOffset + 'px' }">
      <canvas ref="vRulerRef" width="20" :height="rulerVHeight" ></canvas>
    </div>

    <!-- 可滚动视口 -->
    <div
      class="canvas-viewport"
      ref="viewportRef"
      @mousedown.self="handleViewportMouseDown"
      @scroll="drawRulers"
    >
      <!-- 实际画布 -->
      <div
        class="canvas-stage"
        :style="{
          width: screenData.canvasWidth * zoom + 'px',
          height: screenData.canvasHeight * zoom + 'px',
          margin: viewportPadding + 'px'
        }"
      >
        <div
          class="canvas-content"
          ref="canvasContentRef"
          :style="canvasStyle"
          @mousedown="handleCanvasMouseDown"
        >
          <!-- 网格 -->
          <svg v-if="gridSnap" class="grid-overlay" :width="screenData.canvasWidth" :height="screenData.canvasHeight">
            <defs>
              <pattern id="grid" :width="gridSize" :height="gridSize" patternUnits="userSpaceOnUse">
                <path :d="`M ${gridSize} 0 L 0 0 0 ${gridSize}`" fill="none" stroke="rgba(255,255,255,0.04)" stroke-width="0.5" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>

          <!-- 组件渲染 -->
          <div
            v-for="comp in visibleComponents"
            :key="comp.id"
            class="canvas-component"
            :class="{
              'is-selected': isSelected(comp.id!),
              'is-locked': comp.locked,
              'is-hidden': comp.hidden
            }"
            :style="getComponentStyle(comp)"
            @mousedown.stop="handleComponentMouseDown($event, comp)"
            @contextmenu.prevent.stop="emit('contextmenu', { componentId: comp.id!, event: $event })"
          >
            <!-- 组件内容 -->
            <component
              :is="getComponentRenderer(comp.componentType)"
              :component="comp"
              class="component-inner"
            />
            <!-- 选中边框和控制柄 -->
            <template v-if="isSelected(comp.id!) && !comp.locked">
              <div class="selection-border" ></div>
              <div
                v-for="handle in resizeHandles"
                :key="handle.position"
                class="resize-handle"
                :class="'handle-' + handle.position"
                :style="handle.style"
                @mousedown.stop.prevent="handleResizeStart($event, comp, handle.position)"
              ></div>
            </template>
          </div>

          <!-- 框选矩形 -->
          <div
            v-if="selectionRect"
            class="selection-rect"
            :style="{
              left: selectionRect.x + 'px',
              top: selectionRect.y + 'px',
              width: selectionRect.w + 'px',
              height: selectionRect.h + 'px'
            }"
          ></div>
        </div>
      </div>
    </div>
  </div>
</template>
<script lang="ts" setup>
import { type ScreenVO, type ScreenComponentVO } from '@/api/databi/screen'
import ScreenChartComponent from './components/ScreenChartComponent.vue'
import ScreenTextComponent from './components/ScreenTextComponent.vue'
import ScreenDecorationComponent from './components/ScreenDecorationComponent.vue'
import ScreenVideoComponent from './components/ScreenVideoComponent.vue'
import ScreenFilterComponent from './components/ScreenFilterComponent.vue'
import ScreenImageComponent from './components/ScreenImageComponent.vue'
import ScreenTabComponent from './components/ScreenTabComponent.vue'
import ScreenIframeComponent from './components/ScreenIframeComponent.vue'
import ScreenTimeClockComponent from './components/ScreenTimeClockComponent.vue'
import ScreenShapeComponent from './components/ScreenShapeComponent.vue'
import ScreenIconComponent from './components/ScreenIconComponent.vue'

defineOptions({ name: 'ScreenCanvas' })

const props = defineProps<{
  screenData: ScreenVO
  components: ScreenComponentVO[]
  selectedId: number | null
  selectedIds: number[]
  zoom: number
}>()

const emit = defineEmits<{
  select: [id: number | null]
  'multi-select': [ids: number[]]
  'update-component': [data: Partial<ScreenComponentVO>]
  'zoom-change': [zoom: number]
  contextmenu: [payload: { componentId: number; event: MouseEvent }]
}>()

const wrapperRef = ref<HTMLElement>()
const viewportRef = ref<HTMLElement>()
const canvasContentRef = ref<HTMLElement>()
const hRulerRef = ref<HTMLCanvasElement>()
const vRulerRef = ref<HTMLCanvasElement>()

const gridSnap = computed(() => props.screenData.globalStyle?.gridSnap ?? false)
const gridSize = computed(() => props.screenData.globalStyle?.gridSize || 20)
const showRuler = computed(() => props.screenData.globalStyle?.showRuler !== false)
const viewportPadding = 80
const rulerOffset = 20

const rulerHWidth = ref(2000)
const rulerVHeight = ref(1200)

// ===== 组件渲染器 =====
const componentRenderers: Record<string, any> = {
  chart: ScreenChartComponent,
  text: ScreenTextComponent,
  decoration: ScreenDecorationComponent,
  border: ScreenDecorationComponent,
  video: ScreenVideoComponent,
  filter: ScreenFilterComponent,
  image: ScreenImageComponent,
  tab: ScreenTabComponent,
  iframe: ScreenIframeComponent,
  'time-clock': ScreenTimeClockComponent,
  shape: ScreenShapeComponent,
  icon: ScreenIconComponent
}

const getComponentRenderer = (type: string) => {
  return componentRenderers[type] || ScreenTextComponent
}

// ===== 可见组件 =====
const visibleComponents = computed(() => {
  return [...props.components]
    .filter((c) => !c.hidden)
    .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
})

const isSelected = (id: number) => {
  return props.selectedIds.includes(id) || props.selectedId === id
}

// ===== 画布样式 =====
const canvasStyle = computed(() => {
  const bg = props.screenData.backgroundConfig || {}
  const style: Record<string, string> = {
    width: props.screenData.canvasWidth + 'px',
    height: props.screenData.canvasHeight + 'px',
    transform: `scale(${props.zoom})`,
    transformOrigin: 'top left'
  }
  if (bg.type === 'image' && bg.imageUrl) {
    style.backgroundImage = `url(${bg.imageUrl})`
    style.backgroundSize = bg.bgFitMode || (bg.scaleMode === 'fill' ? 'cover' : 'contain')
    style.backgroundRepeat = 'no-repeat'
    style.backgroundPosition = 'center'
    style.backgroundColor = bg.color || '#0d1b2a'
  } else if (bg.type === 'gradient') {
    const angle = bg.gradientAngle || '180deg'
    const from = bg.gradientFrom || '#0d1b2a'
    const to = bg.gradientTo || '#1b2838'
    style.background = `linear-gradient(${angle}, ${from}, ${to})`
  } else {
    style.backgroundColor = bg.color || '#0d1b2a'
  }
  if (bg.bgOpacity !== undefined && bg.bgOpacity < 1) {
    style.opacity = String(bg.bgOpacity)
  }
  return style
})

// ===== 组件样式 =====
const getComponentStyle = (comp: ScreenComponentVO): Record<string, string> => {
  return {
    position: 'absolute',
    left: comp.posX + 'px',
    top: comp.posY + 'px',
    width: comp.width + 'px',
    height: comp.height + 'px',
    zIndex: String(comp.zIndex || 1),
    transform: comp.rotation ? `rotate(${comp.rotation}deg)` : '',
    opacity: comp.hidden ? '0.3' : '1',
    pointerEvents: comp.locked ? 'none' : 'auto'
  }
}

// ===== 缩放控制 =====
const handleWheel = (e: WheelEvent) => {
  if (e.ctrlKey || e.metaKey) {
    e.preventDefault()
    const delta = e.deltaY > 0 ? -0.05 : 0.05
    emit('zoom-change', props.zoom + delta)
  }
}

const zoomIn = () => emit('zoom-change', props.zoom + 0.1)
const zoomOut = () => emit('zoom-change', props.zoom - 0.1)

const zoomFit = () => {
  if (!viewportRef.value) return
  const vw = viewportRef.value.clientWidth - viewportPadding * 2
  const vh = viewportRef.value.clientHeight - viewportPadding * 2
  const sw = props.screenData.canvasWidth
  const sh = props.screenData.canvasHeight
  const fitZoom = Math.min(vw / sw, vh / sh, 1)
  emit('zoom-change', fitZoom)
}

// ===== 选择与拖拽 =====
let dragState: {
  type: 'move' | 'resize' | 'select-rect'
  startX: number
  startY: number
  comp?: ScreenComponentVO
  originals?: { id: number; posX: number; posY: number; width: number; height: number }[]
  resizeHandle?: string
} | null = null

const selectionRect = ref<{ x: number; y: number; w: number; h: number } | null>(null)

const handleViewportMouseDown = (e: MouseEvent) => {
  // 点击空白区域取消选择
  emit('select', null)
}

const handleCanvasMouseDown = (e: MouseEvent) => {
  // 空白区域 - 开始框选
  if (e.target === canvasContentRef.value || (e.target as HTMLElement)?.closest('.grid-overlay')) {
    emit('select', null)
    const rect = canvasContentRef.value!.getBoundingClientRect()
    const startX = (e.clientX - rect.left) / props.zoom
    const startY = (e.clientY - rect.top) / props.zoom

    dragState = { type: 'select-rect', startX, startY }

    const onMove = (me: MouseEvent) => {
      const curX = (me.clientX - rect.left) / props.zoom
      const curY = (me.clientY - rect.top) / props.zoom
      selectionRect.value = {
        x: Math.min(startX, curX),
        y: Math.min(startY, curY),
        w: Math.abs(curX - startX),
        h: Math.abs(curY - startY)
      }
    }

    const onUp = () => {
      if (selectionRect.value) {
        const sr = selectionRect.value
        const selected = props.components.filter((c) => {
          return (
            !c.hidden &&
            !c.locked &&
            c.posX < sr.x + sr.w &&
            c.posX + c.width > sr.x &&
            c.posY < sr.y + sr.h &&
            c.posY + c.height > sr.y
          )
        })
        if (selected.length > 0) {
          emit('multi-select', selected.map((c) => c.id!))
        }
      }
      selectionRect.value = null
      dragState = null
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseup', onUp)
    }

    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseup', onUp)
  }
}

const handleComponentMouseDown = (e: MouseEvent, comp: ScreenComponentVO) => {
  if (comp.locked) return

  // Ctrl+Click 多选
  if (e.ctrlKey || e.metaKey) {
    const ids = [...props.selectedIds]
    const idx = ids.indexOf(comp.id!)
    if (idx >= 0) {
      ids.splice(idx, 1)
    } else {
      ids.push(comp.id!)
    }
    emit('multi-select', ids)
    return
  }

  emit('select', comp.id!)

  const rect = canvasContentRef.value!.getBoundingClientRect()
  const startX = e.clientX
  const startY = e.clientY

  // 记录所有选中组件的原始位置
  const affectedIds = props.selectedIds.includes(comp.id!) ? props.selectedIds : [comp.id!]
  const originals = affectedIds.map((id) => {
    const c = props.components.find((cc) => cc.id === id)!
    return { id, posX: c.posX, posY: c.posY, width: c.width, height: c.height }
  })

  dragState = { type: 'move', startX, startY, comp, originals }

  const onMove = (me: MouseEvent) => {
    if (!dragState || dragState.type !== 'move') return
    let dx = (me.clientX - dragState.startX) / props.zoom
    let dy = (me.clientY - dragState.startY) / props.zoom

    if (gridSnap.value) {
      dx = Math.round(dx / gridSize.value) * gridSize.value
      dy = Math.round(dy / gridSize.value) * gridSize.value
    }

    dragState.originals!.forEach((orig) => {
      emit('update-component', {
        id: orig.id,
        posX: Math.round(orig.posX + dx),
        posY: Math.round(orig.posY + dy)
      })
    })
  }

  const onUp = () => {
    dragState = null
    document.removeEventListener('mousemove', onMove)
    document.removeEventListener('mouseup', onUp)
  }

  document.addEventListener('mousemove', onMove)
  document.addEventListener('mouseup', onUp)
}

// ===== 缩放控制柄 =====
const resizeHandles = [
  { position: 'nw', style: { top: '-4px', left: '-4px', cursor: 'nwse-resize' } },
  { position: 'n', style: { top: '-4px', left: '50%', marginLeft: '-4px', cursor: 'ns-resize' } },
  { position: 'ne', style: { top: '-4px', right: '-4px', cursor: 'nesw-resize' } },
  { position: 'e', style: { top: '50%', right: '-4px', marginTop: '-4px', cursor: 'ew-resize' } },
  { position: 'se', style: { bottom: '-4px', right: '-4px', cursor: 'nwse-resize' } },
  { position: 's', style: { bottom: '-4px', left: '50%', marginLeft: '-4px', cursor: 'ns-resize' } },
  { position: 'sw', style: { bottom: '-4px', left: '-4px', cursor: 'nesw-resize' } },
  { position: 'w', style: { top: '50%', left: '-4px', marginTop: '-4px', cursor: 'ew-resize' } }
]

const handleResizeStart = (e: MouseEvent, comp: ScreenComponentVO, handle: string) => {
  const startX = e.clientX
  const startY = e.clientY
  const orig = { posX: comp.posX, posY: comp.posY, width: comp.width, height: comp.height }
  const minSize = 20

  const onMove = (me: MouseEvent) => {
    let dx = (me.clientX - startX) / props.zoom
    let dy = (me.clientY - startY) / props.zoom

    if (gridSnap.value) {
      dx = Math.round(dx / gridSize.value) * gridSize.value
      dy = Math.round(dy / gridSize.value) * gridSize.value
    }

    let newX = orig.posX
    let newY = orig.posY
    let newW = orig.width
    let newH = orig.height

    if (handle.includes('e')) newW = Math.max(minSize, orig.width + dx)
    if (handle.includes('w')) {
      newW = Math.max(minSize, orig.width - dx)
      newX = orig.posX + orig.width - newW
    }
    if (handle.includes('s')) newH = Math.max(minSize, orig.height + dy)
    if (handle.includes('n')) {
      newH = Math.max(minSize, orig.height - dy)
      newY = orig.posY + orig.height - newH
    }

    emit('update-component', {
      id: comp.id,
      posX: Math.round(newX),
      posY: Math.round(newY),
      width: Math.round(newW),
      height: Math.round(newH)
    })
  }

  const onUp = () => {
    document.removeEventListener('mousemove', onMove)
    document.removeEventListener('mouseup', onUp)
  }

  document.addEventListener('mousemove', onMove)
  document.addEventListener('mouseup', onUp)
}

// ===== 标尺绘制 =====
const drawRulers = () => {
  drawHorizontalRuler()
  drawVerticalRuler()
}

const drawHorizontalRuler = () => {
  const canvas = hRulerRef.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')!
  const w = canvas.width
  ctx.clearRect(0, 0, w, 20)
  ctx.fillStyle = '#2a2a3e'
  ctx.fillRect(0, 0, w, 20)
  ctx.strokeStyle = '#555'
  ctx.fillStyle = '#888'
  ctx.font = '9px monospace'

  const scroll = viewportRef.value?.scrollLeft || 0
  const step = 50 * props.zoom
  const start = Math.floor((scroll - viewportPadding) / step) * step

  for (let px = start; px < scroll + w; px += step) {
    const x = px - scroll + viewportPadding
    const value = Math.round(px / props.zoom)
    ctx.beginPath()
    ctx.moveTo(x, 14)
    ctx.lineTo(x, 20)
    ctx.stroke()
    ctx.fillText(String(value), x + 2, 12)
  }
}

const drawVerticalRuler = () => {
  const canvas = vRulerRef.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')!
  const h = canvas.height
  ctx.clearRect(0, 0, 20, h)
  ctx.fillStyle = '#2a2a3e'
  ctx.fillRect(0, 0, 20, h)
  ctx.strokeStyle = '#555'
  ctx.fillStyle = '#888'
  ctx.font = '9px monospace'

  const scroll = viewportRef.value?.scrollTop || 0
  const step = 50 * props.zoom
  const start = Math.floor((scroll - viewportPadding) / step) * step

  for (let py = start; py < scroll + h; py += step) {
    const y = py - scroll + viewportPadding
    const value = Math.round(py / props.zoom)
    ctx.beginPath()
    ctx.moveTo(14, y)
    ctx.lineTo(20, y)
    ctx.stroke()
    ctx.save()
    ctx.translate(10, y + 2)
    ctx.rotate(-Math.PI / 2)
    ctx.fillText(String(value), 0, 0)
    ctx.restore()
  }
}

onMounted(() => {
  nextTick(() => {
    if (viewportRef.value) {
      rulerHWidth.value = viewportRef.value.clientWidth
      rulerVHeight.value = viewportRef.value.clientHeight
    }
    drawRulers()
  })
})

watch(() => props.zoom, () => nextTick(drawRulers))

// 暴露 zoomFit 供父组件调用
defineExpose({ zoomFit })
</script>
<style lang="scss" scoped>
.screen-canvas-wrapper {
  width: 100%;
  height: 100%;
  position: relative;
  display: grid;
  grid-template-columns: 20px 1fr;
  grid-template-rows: 20px 1fr;
  overflow: hidden;

  &.no-rulers {
    grid-template-columns: 1fr;
    grid-template-rows: 1fr;
  }
}

.zoom-controls {
  position: absolute;
  top: 28px;
  right: 12px;
  z-index: 20;
  display: flex;
  align-items: center;
  gap: 12px;
  background: rgba(37, 37, 54, 0.9);
  padding: 4px 12px;
  border-radius: 6px;
  backdrop-filter: blur(8px);

  .zoom-text {
    color: #aaa;
    font-size: 12px;
    font-family: monospace;
    min-width: 36px;
    text-align: center;
  }
}

.ruler {
  background: #2a2a3e;
  overflow: hidden;

  &.ruler-horizontal {
    grid-column: 2;
    grid-row: 1;
  }

  &.ruler-vertical {
    grid-column: 1;
    grid-row: 2;
  }
}

.canvas-viewport {
  grid-column: 2;
  grid-row: 2;
  overflow: auto;
  position: relative;

  .no-rulers & {
    grid-column: 1;
    grid-row: 1;
  }

  &::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }

  &::-webkit-scrollbar-track {
    background: #1a1a2e;
  }

  &::-webkit-scrollbar-thumb {
    background: #444;
    border-radius: 4px;
  }
}

.canvas-stage {
  position: relative;
  flex-shrink: 0;
}

.canvas-content {
  position: relative;
  overflow: hidden;
  box-shadow: 0 0 40px rgba(0, 0, 0, 0.5);
}

.grid-overlay {
  position: absolute;
  top: 0;
  left: 0;
  pointer-events: none;
  z-index: 0;
}

.canvas-component {
  position: absolute;

  &.is-hidden {
    opacity: 0.3 !important;
    pointer-events: none;
  }

  &.is-locked {
    cursor: not-allowed;
  }

  &:not(.is-locked):not(.is-hidden) {
    cursor: move;
  }
}

.component-inner {
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.selection-border {
  position: absolute;
  top: -1px;
  left: -1px;
  right: -1px;
  bottom: -1px;
  border: 2px solid #409eff;
  pointer-events: none;
  z-index: 999;
}

.resize-handle {
  position: absolute;
  width: 8px;
  height: 8px;
  background: #fff;
  border: 1px solid #409eff;
  border-radius: 1px;
  z-index: 1000;

  &:hover {
    background: #409eff;
  }
}

.selection-rect {
  position: absolute;
  border: 1px dashed #409eff;
  background: rgba(64, 158, 255, 0.1);
  z-index: 9999;
  pointer-events: none;
}
</style>
