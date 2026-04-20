<template>
  <div class="image-widget" :style="{ borderRadius: (widget.style.borderRadius || 0) + 'px', overflow: 'hidden' }" @click="extra.link && window.open(extra.link)">
    <el-image v-if="extra.url" :src="extra.url" :fit="extra.fit || 'cover'" style="width:100%;height:100%" :preview-disabled="true" />
    <div v-else class="image-placeholder">
      <el-icon :size="32" color="#ddd"><Picture /></el-icon>
      <span>点击上传图片</span>
    </div>
  </div>
</template>
<script setup lang="ts">
import { computed } from 'vue'
import { Picture } from '@element-plus/icons-vue'
import type { DashboardWidget, ImageExtra } from '@/databi-core/types'
const props = defineProps<{ widget: DashboardWidget }>()
const extra = computed(() => props.widget.extra as ImageExtra)
const window = globalThis.window
</script>
<style scoped>
.image-widget { width: 100%; height: 100%; cursor: pointer; }
.image-placeholder { width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; color: #c0c4cc; font-size: 12px; background: #fafafa; }
</style>
