<template>
  <!-- 有 id 时在当前 tab 下显示详情，不新开页 -->
  <template v-if="detailId">
    <ContentWrap class="announcement-detail-wrap">
      <el-page-header class="detail-header" @back="goBackDetail" :title="t('common.back')">
        <template #content>
          <span class="header-title">{{ t('workplace.notice') }}</span>
        </template>
      </el-page-header>
      <el-card v-loading="detailLoading" shadow="never" class="detail-card">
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
          <el-divider class="detail-divider" />
          <div class="detail-content prose" v-html="detail.content"></div>
        </template>
        <el-empty v-else-if="!detailLoading" :description="t('exception.noDataTitle')" />
      </el-card>
    </ContentWrap>
  </template>

  <template v-else>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item :label="t('hr.announcement.title')" prop="title">
        <el-input
          v-model="queryParams.title"
          :placeholder="t('hr.announcement.searchTitlePlaceholder')"
          clearable
          class="!w-240px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item :label="t('hr.announcement.status')" prop="status">
        <el-select
          v-model="queryParams.status"
          :placeholder="t('hr.announcement.statusPlaceholder')"
          clearable
          class="!w-240px"
        >
          <el-option :label="t('hr.announcement.statusEnabled')" :value="1" />
          <el-option :label="t('hr.announcement.statusDisabled')" :value="0" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery">
          <Icon icon="ep:search" class="mr-5px" /> {{ t('common.search') }}
        </el-button>
        <el-button @click="resetQuery">
          <Icon icon="ep:refresh" class="mr-5px" /> {{ t('common.reset') }}
        </el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['hr:announcement:create']">
          <Icon icon="ep:plus" class="mr-5px" /> {{ t('action.add') }}
        </el-button>
        <el-button type="danger" plain :disabled="checkedIds.length === 0" @click="handleDeleteBatch" v-hasPermi="['hr:announcement:delete']">
          <Icon icon="ep:delete" class="mr-5px" /> {{ t('hr.announcement.batchDelete') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" @selection-change="handleRowCheckboxChange">
      <el-table-column type="selection" width="55" />
      <el-table-column :label="t('common.index')" align="center" prop="id" width="80" />
      <el-table-column :label="t('hr.announcement.title')" align="center" prop="title" min-width="180" show-overflow-tooltip />
      <el-table-column :label="t('hr.announcement.status')" align="center" prop="status" width="80">
        <template #default="scope">
          <el-tag :type="scope.row.status === 1 ? 'success' : 'info'">
            {{ scope.row.status === 1 ? t('hr.announcement.statusEnabled') : t('hr.announcement.statusDisabled') }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('common.createTime')" align="center" prop="createTime" width="180" :formatter="dateFormatter" />
      <el-table-column :label="t('common.operate')" align="center" width="160" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['hr:announcement:update']">
            {{ t('action.edit') }}
          </el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['hr:announcement:delete']">
            {{ t('action.delete') }}
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>

  <AnnouncementForm ref="formRef" @success="getList" />
  </template>
</template>

<script setup lang="ts">
import { formatTime } from '@/utils'
import { dateFormatter } from '@/utils/formatTime'
import * as AnnouncementApi from '@/api/hr/announcement'
import type { AnnouncementVO } from '@/api/hr/announcement'
import { useTagsViewStore } from '@/store/modules/tagsView'
import AnnouncementForm from './AnnouncementForm.vue'

defineOptions({ name: 'HrAnnouncement' })

const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const tagsViewStore = useTagsViewStore()
const message = useMessage()
const loading = ref(true)
const total = ref(0)
const list = ref<AnnouncementApi.AnnouncementVO[]>([])

const detailId = computed(() => Number(route.query.id) || 0)
const detailLoading = ref(false)
const detail = ref<AnnouncementVO | null>(null)

async function loadDetail() {
  if (!detailId.value) {
    detail.value = null
    return
  }
  detailLoading.value = true
  try {
    detail.value = await AnnouncementApi.getAnnouncement(detailId.value)
  } catch {
    detail.value = null
  } finally {
    detailLoading.value = false
  }
}

function goBackDetail() {
  tagsViewStore.delView(unref(router.currentRoute))
  router.replace('/')
}

watch(detailId, (val) => {
  if (val) loadDetail()
  else detail.value = null
}, { immediate: true })
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  title: '',
  status: undefined
})
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await AnnouncementApi.getAnnouncementPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

const resetQuery = () => {
  queryFormRef.value?.resetFields()
  handleQuery()
}

const formRef = ref()
const openForm = (type: string, id?: number) => {
  formRef.value?.open(type, id)
}

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await AnnouncementApi.deleteAnnouncement(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

const checkedIds = ref<number[]>([])
const handleRowCheckboxChange = (rows: AnnouncementApi.AnnouncementVO[]) => {
  checkedIds.value = rows.map((r) => r.id!).filter(Boolean)
}

const handleDeleteBatch = async () => {
  try {
    await message.delConfirm()
    await AnnouncementApi.deleteAnnouncementList(checkedIds.value)
    checkedIds.value = []
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(() => {
  if (!detailId.value) getList()
})
</script>

<style lang="scss" scoped>
.announcement-detail-wrap {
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
.detail-divider {
  margin: 16px 0 20px 0;
}
.detail-content {
  font-size: 15px;
  line-height: 1.75;
  color: var(--el-text-color-regular);
}
.detail-content :deep(img) {
  max-width: 100%;
  height: auto;
  border-radius: 4px;
}
.detail-content :deep(p) {
  margin: 0 0 12px 0;
}
.detail-content :deep(h1),
.detail-content :deep(h2),
.detail-content :deep(h3) {
  margin: 20px 0 12px 0;
  font-weight: 600;
}
.detail-content :deep(ul),
.detail-content :deep(ol) {
  margin: 0 0 12px 0;
  padding-left: 1.5em;
}
.detail-content :deep(blockquote) {
  margin: 12px 0;
  padding: 8px 16px;
  border-left: 4px solid var(--el-color-primary);
  background: var(--el-fill-color-light);
  border-radius: 0 4px 4px 0;
}
.detail-content :deep(table) {
  width: 100%;
  border-collapse: collapse;
  margin: 12px 0;
}
.detail-content :deep(th),
.detail-content :deep(td) {
  border: 1px solid var(--el-border-color);
  padding: 8px 12px;
  text-align: left;
}
.detail-content :deep(th) {
  background: var(--el-fill-color-light);
  font-weight: 500;
}
</style>
