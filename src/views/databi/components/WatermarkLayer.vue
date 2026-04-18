<template>
  <div v-if="enabled" class="watermark-layer" ref="watermarkRef" ></div>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{
  content?: string
  enabled?: boolean
  dark?: boolean
}>(), {
  content: '',
  enabled: false,
  dark: false
})

const watermarkRef = ref<HTMLDivElement>()

const drawWatermark = () => {
  if (!watermarkRef.value) return
  const dpr = window.devicePixelRatio || 1
  const w = 300 * dpr
  const h = 200 * dpr
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  ctx.scale(dpr, dpr)
  ctx.clearRect(0, 0, 300, 200)
  ctx.font = '14px Arial'
  ctx.fillStyle = props.dark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.06)'
  ctx.translate(150, 100)
  ctx.rotate(-Math.PI / 6)
  ctx.textAlign = 'center'
  ctx.fillText(props.content || '水印', 0, 0)
  watermarkRef.value.style.backgroundImage = `url(${canvas.toDataURL()})`
  watermarkRef.value.style.backgroundSize = '300px 200px'
}

watch(() => [props.content, props.enabled, props.dark], () => {
  nextTick(drawWatermark)
})

onMounted(() => nextTick(drawWatermark))
</script>

<style scoped lang="scss">
.watermark-layer {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 9999;
  background-repeat: repeat;
}
</style>
