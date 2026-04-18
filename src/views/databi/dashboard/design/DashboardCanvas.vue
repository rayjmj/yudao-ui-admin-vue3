<template>
  <div
    class="gv-canvas"
    :style="canvasWrapStyle"
    @click.self="emit('select', null)"
    @wheel.ctrl.prevent="onWheel"
  >
    <!-- Dot-grid background is on the parent wrap, canvas itself is clean -->

    <!-- Ruler: top -->
    <div class="gv-ruler gv-ruler--h" v-if="showGuides">
      <canvas ref="rulerHRef" class="gv-ruler__canvas"></canvas>
    </div>
    <!-- Ruler: left -->
    <div class="gv-ruler gv-ruler--v" v-if="showGuides">
      <canvas ref="rulerVRef" class="gv-ruler__canvas"></canvas>
    </div>

    <!-- Scaled stage -->
    <div
      class="gv-stage"
      :style="stageStyle"
      @click.self="emit('select', null)"
    >
      <!-- Empty state -->
      <div v-if="!props.widgets?.length" class="gv-stage__empty">
        <svg viewBox="0 0 160 120" fill="none" class="gv-stage__empty-svg">
          <rect x="14" y="14" width="132" height="92" rx="10" stroke="#2e3a52" stroke-width="1.5" stroke-dasharray="8 5"/>
          <rect x="28" y="34" width="44" height="30" rx="5" fill="#1e2740"/>
          <rect x="82" y="34" width="50" height="30" rx="5" fill="#1e2740"/>
          <rect x="28" y="74" width="104" height="18" rx="5" fill="#1a2135"/>
          <circle cx="80" cy="20" r="5" fill="#2e3a52"/>
          <line x1="80" y1="25" x2="80" y2="34" stroke="#2e3a52" stroke-width="1.5"/>
        </svg>
        <p class="gv-stage__empty-title">拖入左侧组件开始设计</p>
        <p class="gv-stage__empty-sub">支持图表、筛选器、文本、图片等多种组件</p>
      </div>

      <!-- Grid -->
      <div
        v-else
        ref="gridRef"
        class="gv-grid"
        :style="gridStyle"
      >
        <div
          v-for="widget in visibleWidgets"
          :key="widget.id"
          :ref="el => setRef(widget.id, el as HTMLElement)"
          class="gv-widget"
          :class="{
            'gv-widget--selected': widget.id === props.selectedId,
            'gv-widget--locked': widget.config?.locked,
            'gv-widget--hidden': widget.config?.hidden
          }"
          :style="getWidgetStyle(widget)"
          @click.stop="emit('select', widget.id!)"
          @contextmenu.prevent="emit('contextmenu', { widgetId: widget.id!, event: $event })"
        >
          <div class="gv-widget__body" :style="widgetBodyStyle">
            <component :is="getComp(widget.widgetType)" :widget="widget" />
          </div>

          <!-- Selected overlay -->
          <template v-if="widget.id === props.selectedId && !widget.config?.locked">
            <!-- Resize handles -->
            <span v-for="d in resizeDirs" :key="d" class="gv-widget__handle" :class="`gv-widget__handle--${d}`" :data-dir="d"></span>
            <!-- Selection border label -->
            <span class="gv-widget__sel-label">{{ widget.title || widget.widgetType }}</span>
          </template>

          <!-- Lock badge -->
          <span v-if="widget.config?.locked" class="gv-widget__lock">
            <Icon icon="ep:lock" :size="10" />
          </span>

          <!-- Hidden badge -->
          <span v-if="widget.config?.hidden" class="gv-widget__hidden-badge">
            <Icon icon="ep:hide" :size="10" />
          </span>
        </div>
      </div>

      <!-- Alignment guides -->
      <CanvasMarkLine :dragging-widget="draggingWidget" :all-widgets="props.widgets || []" />
    </div>

    <!-- Zoom bar -->
    <div class="gv-zoom-bar">
      <el-tooltip content="重置缩放 (100%)" placement="top">
        <button class="gv-zoom-btn" @click="zoomScale = 1">
          <Icon icon="ep:aim" :size="13" />
        </button>
      </el-tooltip>
      <button class="gv-zoom-btn" @click="zoomOut" :disabled="zoomScale <= 0.2">
        <Icon icon="ep:minus" :size="13" />
      </button>
      <span class="gv-zoom-val">{{ zoomPercent }}%</span>
      <button class="gv-zoom-btn" @click="zoomIn" :disabled="zoomScale >= 2">
        <Icon icon="ep:plus" :size="13" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import interact from 'interactjs'
import CanvasMarkLine   from './CanvasMarkLine.vue'
import ChartWidget      from './widgets/ChartWidget.vue'
import FilterWidget     from './widgets/FilterWidget.vue'
import TextWidget       from './widgets/TextWidget.vue'
import ImageWidget      from './widgets/ImageWidget.vue'
import TabWidget        from './widgets/TabWidget.vue'
import VideoWidget      from './widgets/VideoWidget.vue'
import IframeWidget     from './widgets/IframeWidget.vue'
import DecorationWidget from './widgets/DecorationWidget.vue'

defineOptions({ name: 'DashboardCanvas' })

const compMap: Record<string, any> = {
  chart: ChartWidget, 'chart-table': ChartWidget, 'chart-card': ChartWidget, 'chart-map': ChartWidget,
  filter: FilterWidget, 'filter-input': FilterWidget, 'filter-date': FilterWidget, 'filter-number': FilterWidget,
  text: TextWidget, 'rich-text': TextWidget,
  image: ImageWidget, video: VideoWidget, iframe: IframeWidget, tab: TabWidget,
  decoration: DecorationWidget, 'decoration-divider': DecorationWidget
}
const getComp = (type: string) => compMap[type] || ChartWidget

interface Widget {
  id: number | string
  widgetType: string
  title?: string
  gridX: number; gridY: number; gridW: number; gridH: number
  config?: Record<string, any>
  styleConfig?: Record<string, any>
  [k: string]: any
}

const props = defineProps<{
  widgets: Widget[]
  selectedId: number | string | null
  layoutConfig: { cols?: number; rowHeight?: number; gap?: number }
  globalStyle: Record<string, any>
  showGuides?: boolean
  snapToGrid?: boolean
}>()

const emit = defineEmits<{
  select: [id: number | string | null]
  updateWidget: [id: number | string, partial: Partial<Widget>]
  contextmenu: [payload: { widgetId: number | string; event: MouseEvent }]
}>()

const resizeDirs = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w']

const gridRef = ref<HTMLElement | null>(null)
const rulerHRef = ref<HTMLCanvasElement | null>(null)
const rulerVRef = ref<HTMLCanvasElement | null>(null)
const widgetRefs = new Map<number | string, HTMLElement>()
const zoomScale = ref(1)
const draggingWidget = ref<any>(null)

const COLS    = computed(() => props.layoutConfig.cols ?? 24)
const ROW_H   = computed(() => props.layoutConfig.rowHeight ?? 40)
const GAP     = computed(() => props.layoutConfig.gap ?? 8)

const zoomPercent = computed(() => Math.round(zoomScale.value * 100))
const visibleWidgets = computed(() => props.widgets ?? [])

const canvasWrapStyle = computed(() => ({
  position: 'relative' as const,
  width: '100%',
  height: '100%',
  overflow: 'auto'
}))

const stageStyle = computed(() => ({
  transform: `scale(${zoomScale.value})`,
  transformOrigin: 'top left',
  minWidth: '100%',
  minHeight: '100%',
  position: 'relative' as const
}))

const gridStyle = computed(() => ({
  display: 'grid',
  gridTemplateColumns: `repeat(${COLS.value}, 1fr)`,
  gridAutoRows: `${ROW_H.value}px`,
  gap: `${GAP.value}px`,
  padding: `${GAP.value * 2}px`,
  minHeight: '600px'
}))

const getWidgetStyle = (w: Widget) => ({
  gridColumn: `${w.gridX} / span ${w.gridW}`,
  gridRow: `${w.gridY} / span ${w.gridH}`
})

const widgetBodyStyle = computed(() => {
  const gs = props.globalStyle || {}
  const s: Record<string, string> = {
    width: '100%', height: '100%', overflow: 'hidden',
    borderRadius: (gs.chartRadius ?? 6) + 'px',
    padding: (gs.padding ?? 8) + 'px',
    backgroundColor: gs.chartBgColor || 'rgba(22,27,39,0.85)'
  }
  if (gs.chartBorder) s.border = `1px solid ${gs.chartBorderColor || '#252d42'}`
  if (gs.shadow) s.boxShadow = '0 4px 20px rgba(0,0,0,0.4)'
  return s
})

function onWheel(e: WheelEvent) {
  zoomScale.value = Math.min(2, Math.max(0.2, zoomScale.value + (e.deltaY > 0 ? -0.08 : 0.08)))
}
function zoomIn()  { zoomScale.value = Math.min(2,   zoomScale.value + 0.1) }
function zoomOut() { zoomScale.value = Math.max(0.2, zoomScale.value - 0.1) }

function setRef(id: number | string, el: HTMLElement | null) {
  el ? widgetRefs.set(id, el) : widgetRefs.delete(id)
}

function snap(val: number, cell: number) { return Math.max(1, Math.round(val / cell)) }

let instances: ReturnType<typeof interact>[] = []

function setupInteract() {
  instances.forEach(i => i.unset()); instances = []
  const grid = gridRef.value; if (!grid) return
  const colW = grid.clientWidth / COLS.value
  const rowH = ROW_H.value + GAP.value

  widgetRefs.forEach((el, id) => {
    const w = props.widgets.find(x => x.id === id)
    if (!w || w.config?.locked) return

    const inst = interact(el)
      .draggable({
        inertia: false, autoScroll: true,
        modifiers: props.snapToGrid ? [interact.modifiers.snap({ targets: [interact.snappers.grid({ x: colW, y: rowH })], range: Infinity, relativePoints: [{ x: 0, y: 0 }] })] : [],
        listeners: {
          start() {
            const r = el.getBoundingClientRect()
            draggingWidget.value = { id, left: r.left, top: r.top, width: r.width, height: r.height }
          },
          move(ev) {
            const t = ev.target as HTMLElement
            const dx = +(t.getAttribute('data-dx') || 0) + ev.dx
            const dy = +(t.getAttribute('data-dy') || 0) + ev.dy
            t.style.transform = `translate(${dx}px,${dy}px)`
            t.setAttribute('data-dx', String(dx)); t.setAttribute('data-dy', String(dy))
            if (draggingWidget.value) draggingWidget.value = { ...draggingWidget.value, left: draggingWidget.value.left + ev.dx, top: draggingWidget.value.top + ev.dy }
          },
          end(ev) {
            const t = ev.target as HTMLElement
            const dx = +(t.getAttribute('data-dx') || 0)
            const dy = +(t.getAttribute('data-dy') || 0)
            t.style.transform = ''; t.removeAttribute('data-dx'); t.removeAttribute('data-dy')
            const dc = snap(dx, colW), dr = snap(dy, rowH)
            if (dc || dr) emit('updateWidget', id, { gridX: Math.max(1, Math.min(w.gridX + dc, COLS.value - w.gridW + 1)), gridY: Math.max(1, w.gridY + dr) })
            draggingWidget.value = null
          }
        }
      })
      .resizable({
        edges: { left: true, right: true, bottom: true, top: true },
        modifiers: [
          ...(props.snapToGrid ? [interact.modifiers.snap({ targets: [interact.snappers.grid({ x: colW, y: rowH })], range: Infinity, relativePoints: [{ x: 0, y: 0 }] })] : []),
          interact.modifiers.restrictSize({ min: { width: colW, height: rowH } })
        ],
        listeners: {
          move(ev) {
            const t = ev.target as HTMLElement
            let x = +(t.getAttribute('data-rx') || 0) + ev.deltaRect.left
            let y = +(t.getAttribute('data-ry') || 0) + ev.deltaRect.top
            Object.assign(t.style, { width: `${ev.rect.width}px`, height: `${ev.rect.height}px`, transform: `translate(${x}px,${y}px)` })
            t.setAttribute('data-rx', String(x)); t.setAttribute('data-ry', String(y))
          },
          end(ev) {
            const t = ev.target as HTMLElement
            const nw = snap(ev.rect.width, colW), nh = snap(ev.rect.height, rowH)
            const rx = +(t.getAttribute('data-rx') || 0), ry = +(t.getAttribute('data-ry') || 0)
            t.style.width = ''; t.style.height = ''; t.style.transform = ''
            t.removeAttribute('data-rx'); t.removeAttribute('data-ry')
            const upd: Partial<Widget> = {}
            if (nw !== w.gridW) upd.gridW = Math.max(1, nw)
            if (nh !== w.gridH) upd.gridH = Math.max(1, nh)
            const dx = snap(rx, colW), dy = snap(ry, rowH)
            if (dx) upd.gridX = Math.max(1, w.gridX + dx)
            if (dy) upd.gridY = Math.max(1, w.gridY + dy)
            if (Object.keys(upd).length) emit('updateWidget', id, upd)
          }
        }
      })

    instances.push(inst)
  })
}

watch(() => [props.widgets, props.selectedId, props.layoutConfig], () => nextTick(setupInteract), { deep: true })
onMounted(() => nextTick(setupInteract))
onUnmounted(() => { instances.forEach(i => i.unset()); instances = [] })
</script>

<style lang="scss" scoped>
$bg-widget:   rgba(22,27,39,.9);
$border:      #252d42;
$primary:     #4f80ff;
$handle-col:  #4f80ff;
$text-2:      #8a94aa;
$text-3:      #5a6480;

.gv-canvas {
  position: relative;
  width: 100%;
  height: 100%;
}

.gv-ruler {
  position: absolute;
  background: #0e1117;
  z-index: 10;
  &--h { top: 0; left: 20px; right: 0; height: 20px; }
  &--v { top: 20px; left: 0; width: 20px; bottom: 0; }
  &__canvas { width: 100%; height: 100%; }
}

.gv-stage {
  padding-top: 0;
  min-width: 100%;
  min-height: 100%;
}

// ── Grid ──────────────────────────────────────────────────────────────────
.gv-grid {
  position: relative;
}

// ── Widget ────────────────────────────────────────────────────────────────
.gv-widget {
  position: relative;
  border-radius: 7px;
  cursor: grab;
  outline: 1.5px solid transparent;
  outline-offset: -1.5px;
  transition: outline-color .12s;

  &:hover { outline-color: rgba(79,128,255,.35); }

  &--selected {
    outline-color: $primary !important;
    cursor: grab;
  }

  &--locked { cursor: default !important; }

  &--hidden { opacity: .25; }
}

.gv-widget__body {
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: $bg-widget;
  backdrop-filter: blur(4px);
}

// Selection label
.gv-widget__sel-label {
  position: absolute;
  top: -22px;
  left: 0;
  font-size: 10px;
  color: #fff;
  background: $primary;
  padding: 2px 7px;
  border-radius: 3px 3px 3px 0;
  pointer-events: none;
  white-space: nowrap;
  max-width: 160px;
  overflow: hidden;
  text-overflow: ellipsis;
}

// Resize handles
.gv-widget__handle {
  position: absolute;
  width: 7px;
  height: 7px;
  background: #fff;
  border: 1.5px solid $handle-col;
  border-radius: 2px;
  z-index: 20;
  pointer-events: auto;
  box-shadow: 0 0 4px rgba(79,128,255,.5);

  &--nw { top: -3.5px; left: -3.5px; cursor: nw-resize; }
  &--n  { top: -3.5px; left: 50%; margin-left: -3.5px; cursor: n-resize; }
  &--ne { top: -3.5px; right: -3.5px; cursor: ne-resize; }
  &--e  { top: 50%; right: -3.5px; margin-top: -3.5px; cursor: e-resize; }
  &--se { bottom: -3.5px; right: -3.5px; cursor: se-resize; }
  &--s  { bottom: -3.5px; left: 50%; margin-left: -3.5px; cursor: s-resize; }
  &--sw { bottom: -3.5px; left: -3.5px; cursor: sw-resize; }
  &--w  { top: 50%; left: -3.5px; margin-top: -3.5px; cursor: w-resize; }
}

// Badges
.gv-widget__lock, .gv-widget__hidden-badge {
  position: absolute;
  top: 5px;
  right: 5px;
  width: 18px;
  height: 18px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
}
.gv-widget__lock { background: rgba(245,99,99,.8); color: #fff; }
.gv-widget__hidden-badge { background: rgba(100,100,120,.7); color: #ccc; }

// ── Empty state ────────────────────────────────────────────────────────────
.gv-stage__empty {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  user-select: none;
  pointer-events: none;
}
.gv-stage__empty-svg { width: 160px; height: 120px; margin-bottom: 20px; opacity: .7; }
.gv-stage__empty-title {
  font-size: 15px;
  font-weight: 600;
  color: #3d4a63;
  margin: 0 0 6px;
}
.gv-stage__empty-sub {
  font-size: 12px;
  color: #2e3a50;
  margin: 0;
}

// ── Zoom bar ───────────────────────────────────────────────────────────────
.gv-zoom-bar {
  position: fixed;
  bottom: 24px;
  right: 340px;   // right panel width + gap
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 5px 8px;
  border-radius: 8px;
  background: rgba(22,27,39,.9);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255,255,255,.08);
  box-shadow: 0 4px 16px rgba(0,0,0,.4);
  z-index: 200;
  user-select: none;
}
.gv-zoom-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: #8a94aa;
  cursor: pointer;
  transition: all .12s;
  &:hover:not(:disabled) { background: rgba(255,255,255,.07); color: #e2e8f5; }
  &:disabled { opacity: .3; cursor: not-allowed; }
}
.gv-zoom-val {
  min-width: 38px;
  text-align: center;
  font-size: 12px;
  font-weight: 600;
  color: #c4cfe5;
}
</style>
