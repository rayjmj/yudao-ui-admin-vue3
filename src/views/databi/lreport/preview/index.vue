<template>
  <div class="lreport-preview-page" :class="{ 'is-mobile': isMobile }">
    <div v-if="loading" class="preview-state">
      <el-icon class="is-loading" :size="36"><Loading /></el-icon>
      <p>报表加载中...</p>
    </div>
    <div v-else-if="error" class="preview-state">
      <el-result icon="error" title="加载失败" :sub-title="error" />
    </div>
    <template v-else>
      <!-- 桌面端顶部工具栏 -->
      <div v-if="!isMobile" class="desktop-toolbar">
        <span class="report-title">{{ reportTitle }}</span>
        <div class="toolbar-actions">
          <el-button v-if="templateId" size="small" :icon="Share" @click="shareDialogVisible = true">分享</el-button>
        </div>
      </div>
      <!-- 移动端工具栏 -->
      <div v-if="isMobile" class="mobile-toolbar">
        <el-button-group>
          <el-button size="small" :icon="ZoomOut" @click="adjustScale(-0.1)" />
          <el-button size="small" disabled>{{ Math.round(scale * 100) }}%</el-button>
          <el-button size="small" :icon="ZoomIn" @click="adjustScale(0.1)" />
        </el-button-group>
        <el-button size="small" :icon="Refresh" @click="resetScale">适应</el-button>
        <div class="flex-1"></div>
        <el-button size="small" :icon="Share" @click="shareDialogVisible = true">分享</el-button>
        <el-button size="small" :icon="Download" @click="(previewEl as any)?.exportPDF?.()">PDF</el-button>
      </div>
      <!-- 报表容器 -->
      <div
        ref="containerEl"
        class="preview-container"
        @touchstart="onTouchStart"
        @touchmove.prevent="onTouchMove"
        @touchend="onTouchEnd"
      >
        <div
          class="preview-inner"
          :style="isMobile ? { transform: `scale(${scale})`, transformOrigin: 'top left', width: '960px' } : {}"
        >
          <luck-preview
            ref="previewEl"
            :report-path="reportPath"
            :params="paramsStr"
            locale="zh"
            style="width: 100%; height: 100%"
            @navigate="handleNavigate"
          />
        </div>
      </div>
    </template>

    <!-- 分享弹窗（create 模式：表单在前，列表在后） -->
    <ShareDialog
      v-model="shareDialogVisible"
      :template-id="templateId"
      mode="create"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Loading, ZoomIn, ZoomOut, Refresh, Download, Share } from '@element-plus/icons-vue'
import { loadLuckReport } from '@/plugins/luckReport'
import { LuckReportApi } from '@/api/databi/lreport'
import ShareDialog from '@/views/databi/lreport/ShareDialog.vue'

const route = useRoute()
const router = useRouter()
const previewEl = ref<any>(null)
const containerEl = ref<HTMLElement | null>(null)
const loading = ref(true)
const error = ref('')
const scale = ref(1)
const isMobile = ref(window.innerWidth < 768)
const onResize = () => { isMobile.value = window.innerWidth < 768 }

// 分享
const shareDialogVisible = ref(false)
const templateId = ref<number | null>(null)

const reportPath = computed(() => (route.query.reportPath as string) || '')
// 从路径中提取报表名（db:xxx → xxx）
const reportTitle = computed(() => {
  const p = reportPath.value
  return p.startsWith('db:') ? p.slice(3).replace(/\.ureport\.xml$/, '') : p
})

const paramsStr = computed(() => {
  const { reportPath: _, ...rest } = route.query
  return Object.keys(rest).length ? JSON.stringify(rest) : ''
})

function handleNavigate(e: CustomEvent) {
  const { target, params, openInNewTab } = e.detail || {}
  if (!target) return
  const routeName = target === 'Preview' ? 'LuckReportPreview' : target
  if (openInNewTab) {
    const resolved = router.resolve({ name: routeName, query: params })
    window.open(resolved.href, '_blank')
  } else {
    router.push({ name: routeName, query: params })
  }
}

function adjustScale(delta: number) {
  scale.value = Math.min(2, Math.max(0.3, +(scale.value + delta).toFixed(2)))
}
function resetScale() {
  const w = containerEl.value?.clientWidth ?? 375
  scale.value = +(Math.min(1, w / 960)).toFixed(2)
}

let lastDist = 0
const getDist = (e: TouchEvent) => Math.hypot(
  e.touches[1].clientX - e.touches[0].clientX,
  e.touches[1].clientY - e.touches[0].clientY
)
function onTouchStart(e: TouchEvent) { if (e.touches.length === 2) lastDist = getDist(e) }
function onTouchMove(e: TouchEvent) {
  if (e.touches.length !== 2) return
  const d = getDist(e)
  if (lastDist > 0) adjustScale((d / lastDist - 1) * 0.5)
  lastDist = d
}
function onTouchEnd() { lastDist = 0 }

onMounted(async () => {
  window.addEventListener('resize', onResize)
  try {
    await loadLuckReport()
    if (isMobile.value) resetScale()
    // 通过报表路径查找 templateId，用于分享功能
    if (reportPath.value) {
      try {
        const list = await LuckReportApi.getReportList()
        const found = list.find((r: any) => r.path === reportPath.value)
        if (found) templateId.value = found.id
      } catch { /* 查不到 templateId 时隐藏分享按钮，不影响预览 */ }
    }
  } catch (e: any) {
    error.value = e.message
  } finally {
    loading.value = false
  }
})
onUnmounted(() => window.removeEventListener('resize', onResize))
</script>

<style scoped lang="scss">
.lreport-preview-page {
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  background: #f5f6fa;
}

.preview-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: #666;
}

.mobile-toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: #fff;
  border-bottom: 1px solid #ebeef5;
  flex-shrink: 0;
}

.desktop-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 16px;
  background: #fff;
  border-bottom: 1px solid #ebeef5;
  flex-shrink: 0;
  min-height: 40px;

  .report-title {
    font-size: 14px;
    font-weight: 500;
    color: #303133;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  .toolbar-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }
}

.preview-container {
  flex: 1;
  overflow: auto;
  -webkit-overflow-scrolling: touch;
}

.preview-inner {
  height: 100%;
  transition: transform 0.1s ease;
  .is-mobile & { height: auto; min-height: 100%; }
}
</style>

