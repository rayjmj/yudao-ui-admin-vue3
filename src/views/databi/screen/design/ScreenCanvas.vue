<template>
  <!-- 大屏画布：绝对像素定位 + 标尺 + 对齐线 + 橡皮筋选框 -->
  <div
    class="screen-canvas-wrap"
    :style="wrapStyle"
    ref="wrapEl"
    @pointerdown="onCanvasPointerDown"
    @pointermove="onCanvasPointerMove"
    @pointerup="onCanvasPointerUp"
    @click.self="emit('deselect')"
    @contextmenu.prevent
  >
    <!-- 标尺 -->
    <div v-if="showRulers" class="ruler-h-wrap">
      <RulerCanvas orientation="horizontal" :width="canvasWidth" :height="20" :zoom="zoom" />
    </div>
    <div v-if="showRulers" class="ruler-v-wrap">
      <RulerCanvas orientation="vertical" :width="20" :height="canvasHeight" :zoom="zoom" />
    </div>

    <!-- 实际画布 -->
    <div
      class="screen-canvas"
      :style="canvasStyle"
      ref="canvasEl"
    >
      <!-- 背景 -->
      <div class="canvas-bg" :style="bgStyle"></div>

      <!-- 组件（按 z-index 排序渲染） -->
      <ScreenComponentItem
        v-for="comp in sortedComponents"
        :key="comp.id"
        :component="comp"
        :zoom="zoom"
        :selected="selectedIds.includes(comp.id)"
        :multi-selected="selectedIds.length > 1 && selectedIds.includes(comp.id)"
        @select="(multi) => emit('select', comp.id, multi)"
        @move="(pixel) => emit('move', comp.id, pixel)"
        @resize="(pixel) => emit('resize', comp.id, pixel)"
        @context-menu="(e) => emit('contextMenu', comp, e)"
        @drag-start="() => { draggingId = comp.id }"
        @drag-end="() => { draggingId = null; alignment.clear() }"
        @drag-move="(dx, dy) => onComponentDragMove(comp.id, dx, dy)"
      />

      <!-- 对齐参考线 -->
      <AlignmentGuides v-if="showGuides && draggingId" :guidelines="alignment.guidelines.value" />

      <!-- 橡皮筋选框 -->
      <div
        v-if="rubber.active.value"
        class="rubber-band"
        :style="{
          left: rubber.rect.value.x + 'px',
          top: rubber.rect.value.y + 'px',
          width: rubber.rect.value.w + 'px',
          height: rubber.rect.value.h + 'px'
        }"
      ></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { ScreenComponent, PixelPosition, BackgroundConfig } from '@/databi-core/types'
import { useAlignment } from '@/databi-core/composables/useAlignment'
import { useRubberBand } from '@/databi-core/composables/useDragResize'
import RulerCanvas from './overlays/ScreenRulerCanvas.vue'
import AlignmentGuides from './overlays/ScreenAlignmentGuides.vue'
import ScreenComponentItem from './ScreenComponentItem.vue'

const props = withDefaults(defineProps<{
  components: ScreenComponent[]
  canvasWidth: number
  canvasHeight: number
  background: BackgroundConfig
  selectedIds: string[]
  zoom?: number
  showRulers?: boolean
  showGuides?: boolean
}>(), { zoom: 0.75, showRulers: true, showGuides: true })

const emit = defineEmits<{
  select: [id: string, multi: boolean]
  deselect: []
  selectRect: [rect: { x: number; y: number; w: number; h: number }]
  move: [id: string, pixel: Partial<PixelPosition>]
  resize: [id: string, pixel: Partial<PixelPosition>]
  moveMulti: [ids: string[], dx: number, dy: number]
  contextMenu: [comp: ScreenComponent, e: MouseEvent]
}>()

const wrapEl = ref<HTMLElement>()
const canvasEl = ref<HTMLElement>()
const draggingId = ref<string | null>(null)
const alignment = useAlignment()
const rubber = useRubberBand({
  onSelectionEnd: (rect) => emit('selectRect', rect)
})

const sortedComponents = computed(() =>
  [...props.components].sort((a, b) => a.pixel.z - b.pixel.z)
)

const wrapStyle = computed(() => ({
  position: 'relative' as const,
  userSelect: 'none' as const
}))

const canvasStyle = computed(() => ({
  position: 'relative' as const,
  width: props.canvasWidth + 'px',
  height: props.canvasHeight + 'px',
  transform: `scale(${props.zoom})`,
  transformOrigin: 'top left',
  overflow: 'hidden',
  flexShrink: 0,
  marginLeft: props.showRulers ? '20px' : '0',
  marginTop: props.showRulers ? '20px' : '0'
}))

const bgStyle = computed(() => {
  const bg = props.background
  if (bg.type === 'image' && bg.image) {
    return { position: 'absolute' as const, inset: '0', backgroundImage: `url(${bg.image})`, backgroundSize: 'cover', backgroundPosition: 'center' }
  }
  if (bg.type === 'gradient' && bg.gradient) {
    return { position: 'absolute' as const, inset: '0', background: bg.gradient }
  }
  return { position: 'absolute' as const, inset: '0', background: bg.color || '#0d1117' }
})

// 橡皮筋选框：在空白处 pointerdown 启动
function onCanvasPointerDown(e: PointerEvent) {
  if ((e.target as HTMLElement).closest('.screen-component-item')) return
  if (e.button !== 0) return
  rubber.startSelection(e, canvasEl.value!)
}

function onCanvasPointerMove(e: PointerEvent) {
  rubber.onPointerMove(e, canvasEl.value!)
}

function onCanvasPointerUp() {
  rubber.endSelection()
}

// 拖拽时实时计算对齐线
function onComponentDragMove(id: string, dx: number, dy: number) {
  if (!props.showGuides) return
  const comp = props.components.find(c => c.id === id)
  if (!comp) return
  const dragging = { x: comp.pixel.x + dx, y: comp.pixel.y + dy, w: comp.pixel.w, h: comp.pixel.h }
  const others = props.components
    .filter(c => c.id !== id)
    .map(c => ({
      id: c.id,
      left: c.pixel.x, top: c.pixel.y,
      right: c.pixel.x + c.pixel.w, bottom: c.pixel.y + c.pixel.h,
      cx: c.pixel.x + c.pixel.w / 2, cy: c.pixel.y + c.pixel.h / 2
    }))
  alignment.compute(dragging, others, false)
}
</script>

<style scoped>
.screen-canvas-wrap {
  position: relative;
  display: inline-block;
}

.ruler-h-wrap {
  position: absolute;
  top: 0; left: 20px; right: 0;
  height: 20px;
  z-index: 10;
}

.ruler-v-wrap {
  position: absolute;
  top: 20px; left: 0;
  width: 20px; bottom: 0;
  z-index: 10;
}

.canvas-bg {
  z-index: 0;
}

.rubber-band {
  position: absolute;
  border: 1px solid #5470c6;
  background: rgba(84, 112, 198, 0.1);
  pointer-events: none;
  z-index: 9999;
}
</style>
