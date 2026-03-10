<template>
  <div class="news-detail">
    <ContentWrap class="detail-wrap">
      <el-card v-loading="loading" shadow="never" class="detail-card">
        <template v-if="detail">
          <h1 class="detail-title">{{ detail.title }}</h1>
          <div class="detail-meta">
            <span v-if="detail.createTime" class="meta-item">
              <Icon icon="ep:clock" class="meta-icon" />
              {{ formatTime(detail.createTime, 'yyyy-MM-dd HH:mm') }}
            </span>
            <span v-if="detail.creator" class="meta-item">
              <Icon icon="ep:user" class="meta-icon" />
              {{ detail.creator }}
            </span>
          </div>
          <p v-if="detail.summary" class="detail-summary">{{ detail.summary }}</p>
          <el-divider class="detail-divider" />
          <div class="detail-content prose" v-html="detail.content"></div>
        </template>
        <el-empty v-else-if="!loading" :description="t('exception.noDataTitle')" />
      </el-card>
    </ContentWrap>
  </div>
</template>

<script lang="ts" setup>
import { formatTime } from '@/utils'
import { getNews } from '@/api/hr/news'
import type { NewsVO } from '@/api/hr/news'
import { useTagsView } from '@/hooks/web/useTagsView'

defineOptions({ name: 'HrNewsDetail' })

const route = useRoute()
const { t } = useI18n()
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
      // 更新标签页标题为新闻标题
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

<style lang="scss" scoped>
.news-detail {
  min-height: 100%;
}

.detail-wrap {
  max-width: 1000px;
  margin: 0 auto;
}

.detail-header {
  margin-bottom: 16px;
  :deep(.el-page-header__content) {
    font-size: 16px;
    font-weight: 500;
  }
}

.header-title {
  color: var(--el-text-color-primary);
}

.detail-card {
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
}

.detail-title {
  font-size: 22px;
  font-weight: 600;
  color: var(--el-text-color-primary);
  line-height: 1.4;
  margin: 0 0 12px 0;
}

.detail-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.meta-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.meta-icon {
  font-size: 14px;
  opacity: 0.85;
}

.detail-summary {
  font-size: 15px;
  color: var(--el-text-color-secondary);
  line-height: 1.6;
  margin: 12px 0 0 0;
}

.detail-divider {
  margin: 16px 0 20px 0;
}

.detail-content {
  font-size: 15px;
  line-height: 1.75;
  color: var(--el-text-color-regular);

  :deep(img) {
    max-width: 100%;
    height: auto;
    border-radius: 4px;
  }

  :deep(p) {
    margin: 0 0 12px 0;
  }

  :deep(h1),
  :deep(h2),
  :deep(h3) {
    margin: 20px 0 12px 0;
    font-weight: 600;
  }

  :deep(ul),
  :deep(ol) {
    margin: 0 0 12px 0;
    padding-left: 1.5em;
  }

  :deep(blockquote) {
    margin: 12px 0;
    padding: 8px 16px;
    border-left: 4px solid var(--el-color-primary);
    background: var(--el-fill-color-light);
    border-radius: 0 4px 4px 0;
  }

  :deep(table) {
    width: 100%;
    border-collapse: collapse;
    margin: 12px 0;
  }

  :deep(th),
  :deep(td) {
    border: 1px solid var(--el-border-color);
    padding: 8px 12px;
    text-align: left;
  }

  :deep(th) {
    background: var(--el-fill-color-light);
    font-weight: 500;
  }
}
</style>
