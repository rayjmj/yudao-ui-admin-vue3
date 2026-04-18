<template>
  <div class="screen-image-comp">
    <div v-if="!imageUrl" class="image-placeholder">
      <div class="placeholder-icon">&#128444;</div>
      <span class="placeholder-text">图片组件</span>
      <span class="placeholder-hint">请配置图片地址</span>
    </div>
    <img
      v-else
      :src="imageUrl"
      :style="imageStyle"
      class="image-element"
      alt=""
      draggable="false"
    />
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'ScreenImageComponent' })

const props = defineProps<{
  component: any
}>()

const imageUrl = computed<string>(() => props.component?.config?.imageUrl || '')
const objectFit = computed<string>(() => props.component?.config?.objectFit || 'cover')
const imageStyle = computed(() => ({
  objectFit: objectFit.value as any,
  width: '100%',
  height: '100%',
  display: 'block',
}))
</script>

<style scoped lang="scss">
.screen-image-comp {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.03);
}

.image-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: rgba(255, 255, 255, 0.3);

  .placeholder-icon {
    font-size: 36px;
    line-height: 1;
    color: rgba(255, 255, 255, 0.15);
  }

  .placeholder-text {
    font-size: 13px;
    color: rgba(255, 255, 255, 0.35);
  }

  .placeholder-hint {
    font-size: 11px;
    color: rgba(255, 255, 255, 0.2);
  }
}

.image-element {
  width: 100%;
  height: 100%;
  display: block;
}
</style>
