<template>
  <ArticleDetailView
    kind="announcement"
    :loading="loading"
    :title="detail?.title"
    :create-time="detail?.createTime"
    :creator="detail?.creator"
    :content="detail?.content"
  />
</template>

<script lang="ts" setup>
import ArticleDetailView from '../components/ArticleDetailView.vue'
import { getAnnouncement } from '@/api/hr/announcement'
import type { AnnouncementVO } from '@/api/hr/announcement'
import { useTagsView } from '@/hooks/web/useTagsView'

defineOptions({ name: 'HrAnnouncementDetail' })

const route = useRoute()
const tagsView = useTagsView()

const loading = ref(true)
const detail = ref<AnnouncementVO | null>(null)

const id = computed(() => Number(route.query.id) || Number(route.params.id) || 0)

async function loadDetail() {
  if (!id.value) {
    loading.value = false
    return
  }
  loading.value = true
  try {
    detail.value = await getAnnouncement(id.value)
    if (detail.value?.title) {
      tagsView.setTitle(detail.value.title, route.path)
    }
  } catch {
    detail.value = null
  } finally {
    loading.value = false
  }
}

onMounted(loadDetail)
watch(id, loadDetail)
</script>
