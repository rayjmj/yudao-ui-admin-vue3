<template>
  <div class="screen-preview" :style="containerStyle" ref="containerRef">
    <div class="screen-canvas" :style="canvasStyle">
      <div
        v-for="comp in sortedComponents"
        :key="comp.id"
        class="screen-comp-wrapper"
        :style="getCompStyle(comp)"
        v-show="!comp.hidden"
      >
        <ScreenChartComponent v-if="comp.componentType === 'chart'" :component="comp" />
        <ScreenTextComponent v-else-if="comp.componentType === 'text'" :component="comp" />
        <ScreenDecorationComponent v-else-if="comp.componentType === 'decoration' || comp.componentType === 'border'" :component="comp" />
        <ScreenImageComponent v-else-if="comp.componentType === 'image'" :component="comp" />
        <ScreenVideoComponent v-else-if="comp.componentType === 'video'" :component="comp" />
        <ScreenFilterComponent v-else-if="comp.componentType === 'filter'" :component="comp" />
        <ScreenTabComponent v-else-if="comp.componentType === 'tab'" :component="comp" />
        <iframe
          v-else-if="comp.componentType === 'iframe' && comp.config?.iframeUrl"
          :src="comp.config.iframeUrl"
          class="comp-iframe"
          frameborder="0"
          allowfullscreen
        ></iframe>
        <div v-else class="comp-fallback">{{ comp.componentType }}</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ScreenApi } from '@/api/databi/screen'
import ScreenChartComponent from '../design/components/ScreenChartComponent.vue'
import ScreenTextComponent from '../design/components/ScreenTextComponent.vue'
import ScreenDecorationComponent from '../design/components/ScreenDecorationComponent.vue'
import ScreenImageComponent from '../design/components/ScreenImageComponent.vue'
import ScreenVideoComponent from '../design/components/ScreenVideoComponent.vue'
import ScreenFilterComponent from '../design/components/ScreenFilterComponent.vue'
import ScreenTabComponent from '../design/components/ScreenTabComponent.vue'

defineOptions({ name: 'DatabiScreenPreview' })
const route = useRoute()
const router = useRouter()
const screen = ref<any>(null)
const components = ref<any[]>([])
const containerRef = ref<HTMLDivElement>()
const scale = ref(1)

const sortedComponents = computed(() =>
  [...components.value].sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
)

const canvasStyle = computed(() => {
  if (!screen.value) return {}
  const bg = screen.value.backgroundConfig || {}
  const bgColor = bg.color || bg.bgColor || '#0d1b2a'
  const bgImage = bg.imageUrl || bg.bgImage || bg.image
  const style: Record<string, any> = {
    width: screen.value.canvasWidth + 'px',
    height: screen.value.canvasHeight + 'px',
    transform: `scale(${scale.value})`,
    transformOrigin: 'top left',
    position: 'relative' as const,
  }
  if (bg.type === 'image' && bgImage) {
    style.backgroundImage = `url(${bgImage})`
    style.backgroundSize = bg.bgFitMode || 'cover'
    style.backgroundRepeat = 'no-repeat'
    style.backgroundPosition = 'center'
    style.backgroundColor = bgColor
  } else if (bg.type === 'gradient') {
    const angle = bg.gradientAngle || '180deg'
    const from = bg.gradientFrom || '#0d1b2a'
    const to = bg.gradientTo || '#1b2838'
    style.background = `linear-gradient(${angle}, ${from}, ${to})`
  } else {
    style.backgroundColor = bgColor
  }
  return style
})

const containerStyle = computed(() => ({
  width: '100vw', height: '100vh', overflow: 'hidden', background: '#000',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
}))

const getCompStyle = (comp: any) => ({
  position: 'absolute' as const,
  left: comp.posX + 'px',
  top: comp.posY + 'px',
  width: comp.width + 'px',
  height: comp.height + 'px',
  transform: comp.rotation ? `rotate(${comp.rotation}deg)` : undefined,
  zIndex: comp.zIndex || 0,
})

const calcScale = () => {
  if (!screen.value || !containerRef.value) return
  const mode = screen.value.globalStyle?.scaleMode ||
    screen.value.backgroundConfig?.scaleMode || 'fit'
  const cw = screen.value.canvasWidth
  const ch = screen.value.canvasHeight
  const sw = window.innerWidth / cw
  const sh = window.innerHeight / ch
  if (mode === 'fill' || mode === 'full') {
    scale.value = Math.max(sw, sh)
  } else if (mode === 'fitWidth') {
    scale.value = sw
  } else if (mode === 'fitHeight') {
    scale.value = sh
  } else if (mode === 'stretch') {
    // Stretch handled via CSS transform scaleX/scaleY separately — approximate with min
    scale.value = Math.min(sw, sh)
  } else if (mode === 'none') {
    scale.value = 1
  } else {
    // 'fit' default
    scale.value = Math.min(sw, sh)
  }
}

let cursorTimer: any
const hideCursor = () => { document.body.style.cursor = 'none' }
const showCursor = () => {
  document.body.style.cursor = ''
  clearTimeout(cursorTimer)
  cursorTimer = setTimeout(hideCursor, 3000)
}

const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') router.back() }

onMounted(async () => {
  const id = Number(route.query.id)
  if (!id) return
  const detail = await ScreenApi.getScreenDetail(id)
  screen.value = detail.screen
  components.value = detail.components || []
  calcScale()
  window.addEventListener('resize', calcScale)
  window.addEventListener('mousemove', showCursor)
  document.addEventListener('keydown', onKey)
  showCursor()
})

onUnmounted(() => {
  window.removeEventListener('resize', calcScale)
  window.removeEventListener('mousemove', showCursor)
  document.removeEventListener('keydown', onKey)
  document.body.style.cursor = ''
  clearTimeout(cursorTimer)
})
</script>

<style scoped lang="scss">
.screen-preview { position: fixed; inset: 0; }
.comp-iframe { width: 100%; height: 100%; border: none; }
.comp-fallback {
  width: 100%; height: 100%;
  display: flex; align-items: center; justify-content: center;
  color: rgba(255, 255, 255, 0.3); font-size: 12px;
}
</style>
