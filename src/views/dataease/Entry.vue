<template>
  <div class="h-full w-full flex items-center justify-center">
    <el-result
      icon="info"
      :title="t('dataease.entry.enteringTitle')"
      :sub-title="t('dataease.entry.enteringSubTitle')"
    >
      <template #extra>
        <el-button type="primary" @click="goDataEase">{{ t('dataease.entry.enterButton') }}</el-button>
      </template>
    </el-result>
  </div>
</template>

<script lang="ts" setup>
import { ElMessage } from 'element-plus'

defineOptions({ name: 'DataEaseEntry' })

const { t } = useI18n() // 国际化

const route = useRoute()
const router = useRouter()
const loading = ref(false)

const goDataEase = async () => {
  if (loading.value) return
  loading.value = true
  try {
    const target = (route.query.target as string) || '/'
    if (target === '/') {
      await router.replace('/dataease/portal')
    } else {
      await router.replace(`/dataease/container?target=${encodeURIComponent(target)}`)
    }
  } catch (error: any) {
    ElMessage.error(error?.message || t('dataease.entry.enterFailed'))
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  goDataEase().catch(() => undefined)
})
</script>
