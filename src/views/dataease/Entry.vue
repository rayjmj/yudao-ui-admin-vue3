<template>
  <div class="h-full w-full flex items-center justify-center">
    <el-result
      icon="info"
      title="正在进入分析平台"
      sub-title="如果未自动跳转，请点击下方按钮重试"
    >
      <template #extra>
        <el-button type="primary" @click="goDataEase">进入 DataEase</el-button>
      </template>
    </el-result>
  </div>
</template>

<script lang="ts" setup>
import { ElMessage } from 'element-plus'

defineOptions({ name: 'DataEaseEntry' })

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
    ElMessage.error(error?.message || '进入 DataEase 失败，请稍后重试')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  goDataEase().catch(() => undefined)
})
</script>
