<template>
  <div class="agreement-page">
    <div class="agreement-container">
      <h1 class="agreement-title">{{ agreement?.title || t('agreement.loading') }}</h1>
      <div v-if="loading" class="loading">{{ t('agreement.loading') }}</div>
      <div
        v-else-if="agreement?.content"
        class="agreement-content"
        v-html="agreement.content"
      />
      <div v-else class="error">{{ t('agreement.noContent') }}</div>
    </div>
  </div>
</template>
<script lang="ts" setup>
import { getAgreementByType } from '@/api/system/agreement'

defineOptions({ name: 'AgreementView' })

const { t } = useI18n()

const route = useRoute()

const loading = ref(true)
const agreement = ref<{ title: string; content: string } | null>(null)

const VALID_TYPES = [
  'software_agreement',
  'privacy_policy',
  'privacy_contacts',
  'privacy_info',
  'privacy_collection',
  'privacy_third_party'
]

const type = computed(() => {
  const t = route.query.type as string
  return VALID_TYPES.includes(t) ? t : 'software_agreement'
})

onMounted(async () => {
  try {
    agreement.value = await getAgreementByType(type.value)
  } catch {
    agreement.value = null
  } finally {
    loading.value = false
  }
})
</script>
<style scoped>
.agreement-page {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 24px;
  box-sizing: border-box;
}
.agreement-container {
  max-width: 800px;
  margin: 0 auto;
  background: #fff;
  padding: 32px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}
.agreement-title {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #ebeef5;
}
.agreement-content {
  font-size: 14px;
  line-height: 1.8;
  color: #606266;
}
.agreement-content :deep(h2) {
  font-size: 18px;
  margin: 20px 0 12px;
}
.agreement-content :deep(h3) {
  font-size: 16px;
  margin: 16px 0 8px;
}
.agreement-content :deep(p) {
  margin: 8px 0;
}
.loading,
.error {
  text-align: center;
  color: #909399;
  padding: 40px;
}
</style>
