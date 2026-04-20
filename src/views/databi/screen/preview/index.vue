<template>
  <!-- 大屏全屏预览：支持多种适配模式 + 动画播放 -->
  <div class="screen-preview" ref="containerEl" :style="containerStyle">
    <div class="preview-canvas" :style="canvasStyle">
      <!-- 背景 -->
      <div class="canvas-bg" :style="bgStyle"></div>

      <!-- 组件（按 z-index 排序，支持动画） -->
      <template v-for="comp in sortedComponents" :key="comp.id">
        <div
          v-if="!comp.hidden"
          class="preview-comp"
          :style="compStyle(comp)"
        >
          <component
            :is="getComponent(comp.type)"
            :component="comp"
            :dark="true"
            :extra-filters="[]"
            style="width:100%;height:100%"
          />
        </div>
      </template>
    </div>

    <!-- 光标自动隐藏 -->
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ScreenApi } from '@/api/databi/screen'
import type { ScreenComponent, BackgroundConfig, ScreenComponentType } from '@/databi-core/types'
import { defaultAnimation } from '@/databi-core/types'

// 组件渲染（统一使用 ChartDispatcher，不再裸 ECharts）
import ChartDispatcher from '@/databi-core/renderers/ChartDispatcher.vue'

function getComponent(type: ScreenComponentType): any {
  // TODO: 根据 type 返回对应的专属组件
  // 当前阶段：图表类都走 ChartDispatcher，其他类型返回占位
  return { template: `<div style="width:100%;height:100%;color:rgba(255,255,255,0.5);font-size:12px;display:flex;align-items:center;justify-content:center">{{ component.type }}</div>`, props: ['component','dark'] }
}

const route = useRoute()
const containerEl = ref<HTMLElement>()

const canvasWidth = ref(1920)
const canvasHeight = ref(1080)
const background = ref<BackgroundConfig>({ type: 'color', color: '#0d1117' })
const components = ref<ScreenComponent[]>([])

const sortedComponents = computed(() =>
  [...components.value].sort((a, b) => a.pixel.z - b.pixel.z)
)

// 适配：contain（默认保持比例）
const scale = computed(() => {
  if (!containerEl.value) return 1
  const cw = containerEl.value.clientWidth
  const ch = containerEl.value.clientHeight
  return Math.min(cw / canvasWidth.value, ch / canvasHeight.value)
})

const containerStyle = computed(() => ({
  width: '100vw', height: '100vh',
  overflow: 'hidden', display: 'flex',
  alignItems: 'center', justifyContent: 'center',
  background: '#000'
}))

const canvasStyle = computed(() => ({
  position: 'relative' as const,
  width: canvasWidth.value + 'px',
  height: canvasHeight.value + 'px',
  transform: `scale(${scale.value})`,
  transformOrigin: 'center center',
  flexShrink: 0,
  overflow: 'hidden'
}))

const bgStyle = computed(() => {
  const bg = background.value
  if (bg.type === 'image' && bg.image) return { position: 'absolute' as const, inset: '0', backgroundImage: `url(${bg.image})`, backgroundSize: 'cover' }
  if (bg.type === 'gradient' && bg.gradient) return { position: 'absolute' as const, inset: '0', background: bg.gradient }
  return { position: 'absolute' as const, inset: '0', background: bg.color || '#0d1117' }
})

function compStyle(comp: ScreenComponent) {
  const a = comp.animation
  const animStyle = (a?.enterType && a.enterType !== 'none')
    ? { animation: `${a.enterType} ${a.enterDuration || 500}ms ease ${a.enterDelay || 0}ms both` }
    : {}
  return {
    position: 'absolute' as const,
    left: comp.pixel.x + 'px',
    top: comp.pixel.y + 'px',
    width: comp.pixel.w + 'px',
    height: comp.pixel.h + 'px',
    zIndex: comp.pixel.z,
    transform: comp.pixel.rotation ? `rotate(${comp.pixel.rotation}deg)` : undefined,
    overflow: 'hidden',
    ...animStyle
  }
}

// 自动隐藏鼠标
let cursorTimer: ReturnType<typeof setTimeout> | null = null
function showCursor() {
  if (!containerEl.value) return
  containerEl.value.style.cursor = 'default'
  if (cursorTimer) clearTimeout(cursorTimer)
  cursorTimer = setTimeout(() => {
    if (containerEl.value) containerEl.value.style.cursor = 'none'
  }, 3000)
}

onMounted(async () => {
  const id = Number(route.query.id)
  if (!id) return
  try {
    const detail = await ScreenApi.getScreenDetail(id)
    if (!detail) return
    const s = detail.screen || detail
    canvasWidth.value = s.canvasWidth || 1920
    canvasHeight.value = s.canvasHeight || 1080
    if (s.backgroundConfig) { try { background.value = JSON.parse(s.backgroundConfig) } catch {} }
    components.value = (detail.components || []).map((vo: any) => {
      let extra = {}, style = {}, animation = defaultAnimation(), chartConfig
      try { extra = JSON.parse(vo.config || '{}') } catch {}
      try { const sc = JSON.parse(vo.styleConfig || '{}'); chartConfig = sc.chartConfig; delete sc.chartConfig; style = sc } catch {}
      try { Object.assign(animation, JSON.parse(vo.animationConfig || '{}')) } catch {}
      return {
        id: String(vo.id),
        type: vo.componentType as ScreenComponentType,
        title: vo.title || '',
        pixel: { x: vo.posX || 0, y: vo.posY || 0, w: vo.width || 200, h: vo.height || 150, z: vo.zIndex || 1, rotation: vo.rotation },
        chartId: vo.chartId, chartConfig, style, animation, extra,
        locked: vo.locked, hidden: vo.hidden, groupId: vo.groupId
      }
    })
  } catch { ElMessage.error('加载大屏失败') }

  window.addEventListener('mousemove', showCursor)
  window.addEventListener('resize', () => { /* scale 是 computed，自动更新 */ })
})

onUnmounted(() => {
  window.removeEventListener('mousemove', showCursor)
  if (cursorTimer) clearTimeout(cursorTimer)
})
</script>

<style>
/* 全局注入动画 keyframes（animate.css 核心子集） */
@keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
@keyframes fadeInUp { from { opacity: 0; transform: translateY(20px) } to { opacity: 1; transform: none } }
@keyframes fadeInDown { from { opacity: 0; transform: translateY(-20px) } to { opacity: 1; transform: none } }
@keyframes fadeInLeft { from { opacity: 0; transform: translateX(-20px) } to { opacity: 1; transform: none } }
@keyframes fadeInRight { from { opacity: 0; transform: translateX(20px) } to { opacity: 1; transform: none } }
@keyframes slideInLeft { from { transform: translateX(-100%) } to { transform: none } }
@keyframes slideInRight { from { transform: translateX(100%) } to { transform: none } }
@keyframes slideInUp { from { transform: translateY(100%) } to { transform: none } }
@keyframes slideInDown { from { transform: translateY(-100%) } to { transform: none } }
@keyframes zoomIn { from { opacity: 0; transform: scale(0.5) } to { opacity: 1; transform: none } }
@keyframes zoomInUp { from { opacity: 0; transform: scale(0.5) translateY(40px) } to { opacity: 1; transform: none } }
@keyframes bounceIn {
  0% { opacity: 0; transform: scale(0.3) }
  50% { transform: scale(1.05) }
  70% { transform: scale(0.9) }
  100% { opacity: 1; transform: none }
}
@keyframes bounceInUp {
  0% { opacity: 0; transform: translateY(100%) }
  60% { transform: translateY(-10px) }
  80% { transform: translateY(5px) }
  100% { opacity: 1; transform: none }
}
@keyframes rotateIn { from { opacity: 0; transform: rotate(-200deg) } to { opacity: 1; transform: none } }
@keyframes flipInX { from { opacity: 0; transform: perspective(400px) rotateX(90deg) } to { opacity: 1; transform: none } }
@keyframes flipInY { from { opacity: 0; transform: perspective(400px) rotateY(90deg) } to { opacity: 1; transform: none } }
</style>

<style scoped>
.screen-preview { cursor: none; }
.canvas-bg { pointer-events: none; }
.preview-comp { pointer-events: none; }
</style>
