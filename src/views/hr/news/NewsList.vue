<template>
  <div class="news-list-page">
    <ContentWrap>
      <div class="list-header">
        <div class="title">
          <span class="title-text">{{ t('hr.news.listPageTitle') }}</span>
          <span class="title-sub">{{ t('hr.news.listPageSubtitle') }}</span>
        </div>
        <div class="actions">
          <el-input
            v-model="queryParams.title"
            :placeholder="t('hr.news.searchTitlePlaceholder')"
            clearable
            class="search-input"
            @keyup.enter="handleQuery"
          >
            <template #prefix>
              <Icon icon="ep:search" />
            </template>
          </el-input>
          <el-button class="ml-8px" @click="handleQuery">
            {{ t('common.search') }}
          </el-button>
          <el-button class="ml-8px" @click="handleReset">
            <Icon icon="ep:refresh" class="mr-5px" /> {{ t('common.reset') }}
          </el-button>
        </div>
      </div>
    </ContentWrap>

    <ContentWrap>
      <div v-loading="loading" class="news-list">
        <div
          v-if="list.length === 0 && !loading"
          class="empty-wrapper"
        >
          <el-empty :description="t('exception.noDataTitle')" />
        </div>
        <div
          v-else
          class="items"
        >
          <div
            v-for="item in list"
            :key="item.id"
            class="item"
            @click="goDetail(item.id)"
          >
            <div class="item-main">
              <div class="item-title">
                <span class="text">{{ item.title }}</span>
                <el-tag
                  v-if="item.status === 1"
                  size="small"
                  type="success"
                  class="ml-8px"
                >
                  {{ t('hr.news.statusEnabled') }}
                </el-tag>
                <el-tag
                  v-else
                  size="small"
                  type="info"
                  class="ml-8px"
                >
                  {{ t('hr.news.statusDisabled') }}
                </el-tag>
              </div>
              <p v-if="item.summary" class="item-summary">
                {{ item.summary }}
              </p>
              <div class="item-meta">
                <span v-if="item.creator" class="meta-item">
                  <Icon icon="ep:user" class="meta-icon" />
                  {{ item.creator }}
                </span>
                <span v-if="item.createTime" class="meta-item">
                  <Icon icon="ep:clock" class="meta-icon" />
                  {{ formatTime(item.createTime, 'yyyy-MM-dd HH:mm') }}
                </span>
              </div>
            </div>
            <Icon icon="ep:arrow-right" class="item-arrow" />
          </div>
        </div>

        <Pagination
          v-if="total > 0"
          class="mt-16px"
          :total="total"
          v-model:page="queryParams.pageNo"
          v-model:limit="queryParams.pageSize"
          @pagination="getList"
        />
      </div>
    </ContentWrap>
  </div>
</template>

<script setup lang="ts">
import { formatTime } from '@/utils'
import { getNewsPage, type NewsVO } from '@/api/hr/news'

defineOptions({ name: 'HrNewsList' })

const router = useRouter()
const { t } = useI18n()

const loading = ref(true)
const total = ref(0)
const list = ref<NewsVO[]>([])

const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  title: ''
})

const getList = async () => {
  loading.value = true
  try {
    const data: any = await getNewsPage({
      ...queryParams,
      status: 1
    })
    list.value = data.list || []
    total.value = data.total || 0
  } finally {
    loading.value = false
  }
}

function handleQuery() {
  queryParams.pageNo = 1
  getList()
}

function handleReset() {
  queryParams.title = ''
  queryParams.pageNo = 1
  getList()
}

function goDetail(id?: number) {
  if (!id) return
  router.push({
    path: '/hr/news/detail',
    query: { id: String(id), from: 'list' }
  })
}

onMounted(getList)
</script>

<style scoped lang="scss">
.news-list-page {
  min-height: 100%;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.title {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.title-text {
  font-size: 18px;
  font-weight: 600;
}

.title-sub {
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.actions {
  display: flex;
  align-items: center;
}

.search-input {
  width: 260px;
}

.news-list {
  min-height: 260px;
}

.empty-wrapper {
  padding: 24px 0;
}

.items {
  display: flex;
  flex-direction: column;
}

.item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 4px;
  border-bottom: 1px solid var(--el-border-color-lighter);
  cursor: pointer;
  transition: background-color 0.2s;

  &:last-child {
    border-bottom: none;
  }

  &:hover {
    background-color: var(--el-fill-color-light);

    .item-title .text {
      color: var(--el-color-primary);
    }
  }
}

.item-main {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
  min-width: 0;
}

.item-title {
  display: flex;
  align-items: center;
  font-size: 14px;
  font-weight: 500;
  color: var(--el-text-color-primary);

  .text {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
}

.item-summary {
  font-size: 13px;
  color: var(--el-text-color-secondary);
  margin: 2px 0 0 0;
}

.item-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.meta-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.meta-icon {
  font-size: 14px;
}

.item-arrow {
  font-size: 16px;
  color: var(--el-text-color-secondary);
  margin-left: 12px;
  flex-shrink: 0;
}
</style>

