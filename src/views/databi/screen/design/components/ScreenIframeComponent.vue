<template>
  <div class="screen-iframe-comp">
    <div v-if="!iframeUrl" class="iframe-placeholder">
      <div class="placeholder-icon">&lt;/&gt;</div>
      <span class="placeholder-text">嵌入网页</span>
      <span class="placeholder-hint">请配置网页地址</span>
    </div>
    <iframe
      v-else
      :src="iframeUrl"
      class="iframe-element"
      frameborder="0"
      allowfullscreen
    ></iframe>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'ScreenIframeComponent' })

const props = defineProps<{
  component: any
}>()

const iframeUrl = computed<string>(() => props.component?.config?.iframeUrl || '')
</script>

<style scoped lang="scss">
.screen-iframe-comp {
  width: 100%;
  height: 100%;
  background: #0a0a0a;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: 2px;
}

.iframe-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: rgba(255, 255, 255, 0.3);

  .placeholder-icon {
    font-size: 32px;
    line-height: 1;
    color: rgba(255, 255, 255, 0.15);
    font-family: monospace;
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

.iframe-element {
  width: 100%;
  height: 100%;
  border: none;
  display: block;
}
</style>
