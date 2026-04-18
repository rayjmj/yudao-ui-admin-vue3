<template>
  <div class="video-widget">
    <template v-if="config.videoUrl">
      <video
        class="video-player"
        :src="config.videoUrl"
        :autoplay="config.autoplay"
        :loop="config.loop"
        :muted="config.muted ?? config.autoplay"
        controls
      ></video>
    </template>
    <template v-else>
      <div class="video-placeholder">
        <el-icon class="placeholder-icon"><i class="ep-video-camera"></i></el-icon>
        <span class="placeholder-text">请配置视频地址</span>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ widget: any }>()

const config = computed<{
  videoUrl?: string
  autoplay?: boolean
  loop?: boolean
  muted?: boolean
}>(() => props.widget?.config ?? {})
</script>

<style scoped lang="scss">
.video-widget {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #000;
  border-radius: 4px;
  overflow: hidden;
}

.video-player {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.video-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #999;
  background: #1a1a2e;
  width: 100%;
  height: 100%;

  .placeholder-icon {
    font-size: 36px;
    color: #555;
  }

  .placeholder-text {
    font-size: 13px;
    color: #666;
  }
}
</style>
