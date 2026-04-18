<template>
  <div class="screen-video-comp">
    <div v-if="!videoUrl" class="video-placeholder">
      <div class="placeholder-icon">&#9654;</div>
      <span class="placeholder-text">视频组件</span>
      <span class="placeholder-hint">请配置视频地址</span>
    </div>
    <video
      v-else
      :src="videoUrl"
      :autoplay="autoplay"
      :loop="loop"
      :muted="muted"
      :poster="poster || undefined"
      class="video-element"
      playsinline
      controls
    ></video>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'ScreenVideoComponent' })

const props = defineProps<{
  component: any
}>()

const videoUrl = computed<string>(() => props.component?.config?.videoUrl || '')
const autoplay = computed<boolean>(() => !!props.component?.config?.autoplay)
const loop = computed<boolean>(() => !!props.component?.config?.loop)
const muted = computed<boolean>(() => props.component?.config?.muted !== false)
const poster = computed<string>(() => props.component?.config?.poster || '')
</script>

<style scoped lang="scss">
.screen-video-comp {
  width: 100%;
  height: 100%;
  background: #0a0a0a;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: 2px;
}

.video-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: rgba(255, 255, 255, 0.3);

  .placeholder-icon {
    font-size: 40px;
    line-height: 1;
    color: rgba(255, 255, 255, 0.15);
  }

  .placeholder-text {
    font-size: 14px;
    color: rgba(255, 255, 255, 0.4);
  }

  .placeholder-hint {
    font-size: 11px;
    color: rgba(255, 255, 255, 0.2);
  }
}

.video-element {
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: #000;
  display: block;
}
</style>
