<template>
  <div class="canvas-rulers" v-if="enabled">
    <!-- 水平标尺 -->
    <canvas
      ref="hRulerRef"
      class="ruler ruler--h"
      :width="hWidth"
      :height="RULER_SIZE"
      :style="{ width: hWidth + 'px', height: RULER_SIZE + 'px' }"
    ></canvas>
    <!-- 垂直标尺 -->
    <canvas
      ref="vRulerRef"
      class="ruler ruler--v"
      :width="RULER_SIZE"
      :height="vHeight"
      :style="{ width: RULER_SIZE + 'px', height: vHeight + 'px' }"
    ></canvas>
    <!-- 左上角 -->
    <div class="ruler-corner"></div>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'CanvasRuler' })

const RULER_SIZE = 20

const props = withDefaults(
  defineProps<{
    enabled?: boolean
    /** 画布宽度（px） */
    canvasWidth: number
    /** 画布高度（px） */
    canvasHeight: number
    /** 缩放比例 */
    scale?: number
    /** 当前选中组件的边界（px，相对画布左上角） */
    highlight?: { left: number; top: number; width: number; height: number } | null
  }>(),
  { enabled: true, scale: 1, highlight: null }
)

const hRulerRef = ref<HTMLCanvasElement>()
const vRulerRef = ref<HTMLCanvasElement>()

const hWidth = computed(() => Math.max(800, Math.ceil(props.canvasWidth * props.scale) + RULER_SIZE))
const vHeight = computed(() => Math.max(600, Math.ceil(props.canvasHeight * props.scale) + RULER_SIZE))

const drawRulers = () => {
  drawHorizontalRuler()
  drawVerticalRuler()
}

const drawHorizontalRuler = () => {
  const canvas = hRulerRef.value
  if (!canvas) return
  const dpr = window.devicePixelRatio || 1
  const w = hWidth.value
  const h = RULER_SIZE
  canvas.width = w * dpr
  canvas.height = h * dpr
  canvas.style.width = w + 'px'
  canvas.style.height = h + 'px'
  const ctx = canvas.getContext('2d')!
  ctx.scale(dpr, dpr)
  ctx.clearRect(0, 0, w, h)

  // 背景
  ctx.fillStyle = '#f5f6f7'
  ctx.fillRect(0, 0, w, h)
  // 底部边框
  ctx.strokeStyle = '#d9dcdf'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(0, h - 0.5)
  ctx.lineTo(w, h - 0.5)
  ctx.stroke()

  // 刻度（每 10px 一小格，每 50px 一大格带数字）
  const s = props.scale
  const step = 10
  const majorStep = 50
  const startX = RULER_SIZE
  ctx.font = '10px -apple-system, sans-serif'
  ctx.fillStyle = '#86909c'
  ctx.textBaseline = 'top'

  for (let x = 0; x * s + startX < w; x += step) {
    const px = Math.round(x * s + startX)
    const isMajor = x % majorStep === 0
    const tickH = isMajor ? 8 : 4
    ctx.strokeStyle = isMajor ? '#86909c' : '#c9cdd4'
    ctx.beginPath()
    ctx.moveTo(px + 0.5, h - tickH)
    ctx.lineTo(px + 0.5, h)
    ctx.stroke()
    if (isMajor && x > 0) {
      ctx.fillText(String(x), px + 2, 2)
    }
  }

  // 高亮选中组件范围
  if (props.highlight) {
    const hi = props.highlight
    const hLeft = hi.left * s + startX
    const hRight = (hi.left + hi.width) * s + startX
    ctx.fillStyle = 'rgba(51, 112, 255, 0.15)'
    ctx.fillRect(hLeft, 0, hRight - hLeft, h)
    ctx.strokeStyle = '#3370ff'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(hLeft + 0.5, 0)
    ctx.lineTo(hLeft + 0.5, h)
    ctx.moveTo(hRight - 0.5, 0)
    ctx.lineTo(hRight - 0.5, h)
    ctx.stroke()
  }
}

const drawVerticalRuler = () => {
  const canvas = vRulerRef.value
  if (!canvas) return
  const dpr = window.devicePixelRatio || 1
  const w = RULER_SIZE
  const h = vHeight.value
  canvas.width = w * dpr
  canvas.height = h * dpr
  canvas.style.width = w + 'px'
  canvas.style.height = h + 'px'
  const ctx = canvas.getContext('2d')!
  ctx.scale(dpr, dpr)
  ctx.clearRect(0, 0, w, h)

  ctx.fillStyle = '#f5f6f7'
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = '#d9dcdf'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(w - 0.5, 0)
  ctx.lineTo(w - 0.5, h)
  ctx.stroke()

  const s = props.scale
  const step = 10
  const majorStep = 50
  const startY = RULER_SIZE
  ctx.font = '10px -apple-system, sans-serif'
  ctx.fillStyle = '#86909c'
  ctx.textBaseline = 'top'

  for (let y = 0; y * s + startY < h; y += step) {
    const py = Math.round(y * s + startY)
    const isMajor = y % majorStep === 0
    const tickW = isMajor ? 8 : 4
    ctx.strokeStyle = isMajor ? '#86909c' : '#c9cdd4'
    ctx.beginPath()
    ctx.moveTo(w - tickW, py + 0.5)
    ctx.lineTo(w, py + 0.5)
    ctx.stroke()
    if (isMajor && y > 0) {
      ctx.save()
      ctx.translate(2, py + 2)
      ctx.rotate(-Math.PI / 2)
      ctx.textAlign = 'right'
      ctx.fillText(String(y), 0, 0)
      ctx.restore()
    }
  }

  if (props.highlight) {
    const hi = props.highlight
    const hTop = hi.top * s + startY
    const hBottom = (hi.top + hi.height) * s + startY
    ctx.fillStyle = 'rgba(51, 112, 255, 0.15)'
    ctx.fillRect(0, hTop, w, hBottom - hTop)
    ctx.strokeStyle = '#3370ff'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(0, hTop + 0.5)
    ctx.lineTo(w, hTop + 0.5)
    ctx.moveTo(0, hBottom - 0.5)
    ctx.lineTo(w, hBottom - 0.5)
    ctx.stroke()
  }
}

watch(
  () => [props.canvasWidth, props.canvasHeight, props.scale, props.highlight, props.enabled],
  () => {
    nextTick(drawRulers)
  },
  { deep: true }
)

onMounted(() => nextTick(drawRulers))
</script>

<style scoped lang="scss">
.canvas-rulers {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 10;
}

.ruler {
  position: absolute;

  &--h {
    top: 0;
    left: 0;
  }

  &--v {
    top: 0;
    left: 0;
  }
}

.ruler-corner {
  position: absolute;
  top: 0;
  left: 0;
  width: 20px;
  height: 20px;
  background: #f0f2f5;
  border-right: 1px solid #d9dcdf;
  border-bottom: 1px solid #d9dcdf;
  z-index: 2;
}
</style>
