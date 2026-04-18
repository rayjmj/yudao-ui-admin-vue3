<template>
  <div class="screen-text-comp" :style="textStyle">
    {{ content }}
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ component: any }>()

const config = computed(() => props.component?.config || {})
const styleConfig = computed(() => props.component?.styleConfig || {})

const content = computed(() => config.value.content || '文本')

const textStyle = computed(() => ({
  fontSize: (config.value.fontSize || styleConfig.value.fontSize || 24) + 'px',
  color: config.value.color || styleConfig.value.color || '#fff',
  fontWeight: config.value.fontWeight || styleConfig.value.fontWeight || 'normal',
  textAlign: config.value.textAlign || styleConfig.value.textAlign || 'center',
  lineHeight: config.value.lineHeight || styleConfig.value.lineHeight || 1.4,
  textShadow: (config.value.shadow || styleConfig.value.shadow)
    ? `0 0 10px ${config.value.color || styleConfig.value.color || '#fff'}`
    : 'none',
}))
</script>

<style scoped lang="scss">
.screen-text-comp {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  word-break: break-word;
}
</style>
