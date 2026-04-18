<template>
  <div class="iframe-widget">
    <template v-if="config.iframeUrl">
      <iframe
        class="iframe-content"
        :src="config.iframeUrl"
        frameborder="0"
        allowfullscreen
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
      ></iframe>
    </template>
    <template v-else>
      <div class="iframe-placeholder">
        <el-icon class="placeholder-icon"><i class="ep-link"></i></el-icon>
        <span class="placeholder-text">请配置页面地址</span>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ widget: any }>()

const config = computed<{ iframeUrl?: string }>(() => props.widget?.config ?? {})
</script>

<style scoped lang="scss">
.iframe-widget {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: 4px;
}

.iframe-content {
  width: 100%;
  height: 100%;
  border: none;
  display: block;
}

.iframe-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  height: 100%;
  background: #f5f7fa;
  border: 2px dashed #dcdfe6;
  border-radius: 4px;

  .placeholder-icon {
    font-size: 36px;
    color: #c0c4cc;
  }

  .placeholder-text {
    font-size: 13px;
    color: #909399;
  }
}
</style>
