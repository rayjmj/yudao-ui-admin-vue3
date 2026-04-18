<template>
  <div class="image-widget" :style="containerStyle">
    <img
      v-if="imageUrl && !loadError"
      :src="imageUrl"
      :style="imgStyle"
      alt=""
      @error="handleError"
      @load="handleLoad"
    />
    <div v-if="loadError" class="error-state">
      <Icon icon="ep:picture-filled" :size="32" color="#f56c6c" />
      <span>图片加载失败</span>
    </div>
    <div v-if="!imageUrl" class="placeholder">
      <Icon icon="ep:picture" :size="36" color="#c0c4cc" />
      <span>请设置图片地址</span>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ widget: any }>()

const config = computed(() => props.widget?.config || {})
const styleConfig = computed(() => props.widget?.styleConfig || {})

const imageUrl = computed(() => config.value.imageUrl)
const loadError = ref(false)

const containerStyle = computed(() => {
  const r = config.value.borderRadius || styleConfig.value.borderRadius || 0
  return {
    borderRadius: r + 'px',
    overflow: 'hidden'
  }
})

const imgStyle = computed(() => ({
  objectFit: config.value.objectFit || styleConfig.value.objectFit || 'contain'
}))

const handleError = () => {
  loadError.value = true
}

const handleLoad = () => {
  loadError.value = false
}

watch(() => config.value.imageUrl, () => {
  loadError.value = false
})
</script>

<style scoped lang="scss">
.image-widget {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;

  img {
    width: 100%;
    height: 100%;
    display: block;
  }
}

.placeholder,
.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  color: #c0c4cc;
  font-size: 12px;
  position: absolute;
  inset: 0;
  background: #f5f7fa;
}

.error-state {
  color: #f56c6c;
  background: #fef0f0;
}
</style>
