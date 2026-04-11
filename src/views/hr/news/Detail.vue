<template>
  <ArticleDetailView
    kind="news"
    :loading="loading"
    :title="detail?.title"
    :create-time="detail?.createTime"
    :creator="detail?.creator"
    :summary="detail?.summary"
    :content="detail?.content"
  />
</template>

<script lang="ts" setup>
import ArticleDetailView from '../components/ArticleDetailView.vue'
import { getNews } from '@/api/hr/news'
import type { NewsVO } from '@/api/hr/news'
import { useTagsView } from '@/hooks/web/useTagsView'

defineOptions({ name: 'HrNewsDetail' })

const route = useRoute()
const tagsView = useTagsView()

const loading = ref(true)
const detail = ref<NewsVO | null>(null)

const id = computed(() => Number(route.query.id) || Number(route.params.id) || 0)

async function loadDetail() {
  if (!id.value) {
    loading.value = false
    return
  }
  loading.value = true
  try {
    detail.value = await getNews(id.value)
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
