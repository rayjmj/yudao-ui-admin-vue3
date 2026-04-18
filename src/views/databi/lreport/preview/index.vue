<template>
  <div class="lreport-preview-page">
    <div v-if="loading" class="lreport-preview-page__loading">
      <el-icon class="is-loading" :size="36"><Loading /></el-icon>
      <p>报表加载中...</p>
    </div>
    <div v-else-if="error" class="lreport-preview-page__error">
      <el-result icon="error" title="加载失败" :sub-title="error" />
    </div>
    <!-- luck-preview 是 Web Component -->
    <luck-preview
      v-else
      ref="previewEl"
      :report-path="reportPath"
      :params="paramsStr"
      locale="zh"
      style="width: 100%; height: 100%"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { Loading } from '@element-plus/icons-vue'
import { loadLuckReport } from '@/plugins/luckReport'

const route = useRoute()

const previewEl = ref<HTMLElement | null>(null)
const loading = ref(true)
const error = ref('')

const reportPath = computed(() => (route.query.reportPath as string) || '')

// 将路由 query 中除 reportPath 之外的参数透传给报表
const paramsStr = computed(() => {
  const { reportPath: _, ...rest } = route.query
  return Object.keys(rest).length ? JSON.stringify(rest) : ''
})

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
.lreport-preview-page {
  width: 100vw;
  height: 100vh;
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
