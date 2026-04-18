<template>
  <div class="lreport-designer-page">
    <div v-if="loading" class="lreport-designer-page__loading">
      <el-icon class="is-loading" :size="36"><Loading /></el-icon>
      <p>报表设计器加载中...</p>
    </div>
    <div v-else-if="error" class="lreport-designer-page__error">
      <el-result icon="error" title="加载失败" :sub-title="error" />
    </div>
    <!-- luck-designer 是 Web Component，Vue 编译器已通过 isCustomElement 忽略警告 -->
    <luck-designer
      v-else
      ref="designerEl"
      :report-path="reportPath"
      locale="zh"
      style="width: 100%; height: 100%"
      @navigate="handleNavigate"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Loading } from '@element-plus/icons-vue'
import { loadLuckReport } from '@/plugins/luckReport'

const route = useRoute()
const router = useRouter()

const designerEl = ref<HTMLElement | null>(null)
const loading = ref(true)
const error = ref('')

const reportPath = computed(() => (route.query.reportPath as string) || '')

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

onMounted(async () => {
  try {
    await loadLuckReport()
  } catch (e: any) {
    error.value = e.message
  } finally {
    loading.value = false
  }
})
</script>

<style scoped lang="scss">
.lreport-designer-page {
  width: 100%;
  height: calc(100vh - 84px); /* 84px = 顶部导航50px + TagsView34px */
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;

  &__loading,
  &__error {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    color: #666;
  }
}
</style>
