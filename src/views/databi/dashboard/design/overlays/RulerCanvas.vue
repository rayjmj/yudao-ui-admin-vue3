<template>
  <canvas ref="canvasEl" class="ruler-canvas" ></canvas>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'

const props = defineProps<{
  width: number
  height: number
  zoom: number
  orientation?: 'horizontal' | 'vertical'
}>()

const canvasEl = ref<HTMLCanvasElement>()
let ro: ResizeObserver | null = null

function draw() {
  const el = canvasEl.value
  if (!el) return
  const ctx = el.getContext('2d')
  if (!ctx) return

  const dpr = window.devicePixelRatio || 1
  const W = el.offsetWidth, H = el.offsetHeight
  el.width = W * dpr
  el.height = H * dpr
  ctx.scale(dpr, dpr)
  ctx.clearRect(0, 0, W, H)
  ctx.fillStyle = '#f0f0f0'
  ctx.fillRect(0, 0, W, H)

  ctx.strokeStyle = '#bbb'
  ctx.fillStyle = '#888'
  ctx.font = `10px sans-serif`
  ctx.textAlign = 'center'
  ctx.lineWidth = 0.5

  const step = getStep(props.zoom)
  const total = props.orientation === 'vertical' ? props.height : props.width

  for (let px = 0; px <= total * props.zoom; px += step * props.zoom) {
    const value = Math.round(px / props.zoom)
    if (props.orientation === 'vertical') {
      ctx.beginPath()
      ctx.moveTo(H - 6, px)
      ctx.lineTo(H, px)
      ctx.stroke()
      if (value % (step * 5) === 0) {
        ctx.save()
        ctx.translate(5, px)
        ctx.rotate(-Math.PI / 2)
        ctx.fillText(String(value), 0, 0)
        ctx.restore()
      }
    } else {
      ctx.beginPath()
      ctx.moveTo(px, H - 6)
      ctx.lineTo(px, H)
      ctx.stroke()
      if (value % (step * 5) === 0) {
        ctx.fillText(String(value), px, H - 8)
      }
    }
  }
}

function getStep(zoom: number): number {
  if (zoom >= 1.5) return 10
  if (zoom >= 0.75) return 20
  if (zoom >= 0.5) return 50
  return 100
}

onMounted(() => {
  draw()
  ro = new ResizeObserver(draw)
  if (canvasEl.value) ro.observe(canvasEl.value)
})

watch(() => [props.width, props.height, props.zoom], draw)
onUnmounted(() => ro?.disconnect())
</script>

<style scoped>
.ruler-canvas {
  display: block;
  width: 100%;
  height: 100%;
}
</style>
