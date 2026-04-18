<template>
  <div class="screen-shape" :class="`shape-${shapeType}`" :style="shapeStyle">
    <svg v-if="shapeType === 'triangle'" width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 100 100">
      <polygon points="50,0 100,100 0,100" :fill="bgColor" :stroke="borderColor" :stroke-width="borderWidth" />
    </svg>
    <svg v-else-if="shapeType === 'star'" width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 100 100">
      <polygon
        points="50,2 61,38 98,38 68,60 79,95 50,73 21,95 32,60 2,38 39,38"
        :fill="bgColor"
        :stroke="borderColor"
        :stroke-width="borderWidth"
      />
    </svg>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'ScreenShapeComponent' })

const props = defineProps<{ component: any }>()

const shapeType = computed<'rect' | 'circle' | 'triangle' | 'star'>(
  () => props.component?.config?.shapeType || 'rect'
)
const bgColor = computed(
  () => props.component?.styleConfig?.backgroundColor || 'rgba(51, 112, 255, 0.2)'
)
const borderColor = computed(() => props.component?.styleConfig?.borderColor || '#3370ff')
const borderWidth = computed(() => props.component?.styleConfig?.borderWidth || 2)

const shapeStyle = computed(() => {
  if (shapeType.value === 'rect') {
    return {
      width: '100%',
      height: '100%',
      background: bgColor.value,
      border: `${borderWidth.value}px solid ${borderColor.value}`,
      borderRadius: (props.component?.styleConfig?.borderRadius || 0) + 'px'
    }
  }
  if (shapeType.value === 'circle') {
    return {
      width: '100%',
      height: '100%',
      background: bgColor.value,
      border: `${borderWidth.value}px solid ${borderColor.value}`,
      borderRadius: '50%'
    }
  }
  return { width: '100%', height: '100%' }
})
</script>

<style scoped lang="scss">
.screen-shape {
  width: 100%;
  height: 100%;
}
</style>
