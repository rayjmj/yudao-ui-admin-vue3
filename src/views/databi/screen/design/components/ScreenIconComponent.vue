<template>
  <div class="screen-icon-component" :style="wrapperStyle">
    <Icon :icon="iconName" :size="iconSize" />
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'ScreenIconComponent' })

const props = defineProps<{ component: any }>()

const iconName = computed(() => props.component?.config?.iconName || 'ep:element-plus')
const iconSize = computed(() => props.component?.styleConfig?.iconSize || 32)

const wrapperStyle = computed(() => {
  const s = props.component?.styleConfig || {}
  return {
    color: s.color || '#ffffff',
    background: s.backgroundColor || 'transparent',
    borderRadius: (s.borderRadius || 0) + 'px'
  }
})
</script>

<style scoped lang="scss">
.screen-icon-component {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
}
</style>
