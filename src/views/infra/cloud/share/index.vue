<template>
  <ContentWrap class="cloud-manage-filter-card">
    <el-form
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      class="cloud-manage-filter-form"
    >
      <el-form-item :label="t('cloud.shareManage.resourceName')" prop="resourceName">
        <el-input
          v-model="queryParams.resourceName"
          :placeholder="t('cloud.shareManage.resourceNamePlaceholder')"
          clearable
          style="width: 200px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item :label="t('cloud.shareManage.status')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="t('cloud.shareManage.searchStatusPlaceholder')" clearable style="width: 120px">
          <el-option
            v-for="opt in SHARE_STATUS_OPTIONS"
            :key="opt.value"
            :label="opt.label"
            :value="opt.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleQuery">
          <Icon icon="ep:search" class="mr-5px" /> {{ t('cloud.shareManage.search') }}
        </el-button>
        <el-button @click="resetQuery">
          <Icon icon="ep:refresh" class="mr-5px" /> {{ t('cloud.shareManage.reset') }}
        </el-button>
        <el-button
          type="danger"
          :disabled="selectedIds.length === 0"
          @click="handleBatchCancel"
        >
          <Icon icon="ep:close" class="mr-5px" /> {{ t('cloud.shareManage.batchCancel') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap class="cloud-manage-list-card">
    <div class="cloud-table-shell">
      <el-table
        v-loading="loading"
        :data="list"
        @selection-change="handleSelectionChange"
      >
        <template #empty>
          <div class="cloud-empty-state cloud-empty-state--plain">
            <Icon icon="ep:share" :size="64" class="cloud-empty-state__icon" />
            <div class="cloud-empty-state__title">{{ t('cloud.shareManage.listEmpty') }}</div>
            <div class="cloud-empty-state__hint">{{ t('cloud.shareManage.listEmptyHint') }}</div>
          </div>
        </template>
        <el-table-column type="selection" width="50" :selectable="checkSelectable" />
      <el-table-column :label="t('cloud.shareManage.columnResourceName')" min-width="200" show-overflow-tooltip>
        <template #default="{ row }">
          <div class="resource-cell">
            <Icon
              :icon="row.resourceType === RESOURCE_TYPE.FOLDER ? 'ep:folder' : getFileIcon(getExtension(row.resourceName))"
              :color="row.resourceType === RESOURCE_TYPE.FOLDER ? '#E6A23C' : getFileColor(getExtension(row.resourceName))"
              class="resource-icon"
            />
            <span>{{ row.resourceName }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column :label="t('cloud.shareManage.columnStatus')" width="100">
        <template #default="{ row }">
          <el-tag :type="getStatusType(row.status)">
            {{ getStatusLabel(row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('cloud.shareManage.columnViewDownload')" width="140">
        <template #default="{ row }">
          {{ row.viewCount }} / {{ row.downloadCount }}
        </template>
      </el-table-column>
      <el-table-column :label="t('cloud.shareManage.columnExpireTime')" width="180">
        <template #default="{ row }">
          {{ row.expireTime ? formatDate(row.expireTime) : t('cloud.share.expireForever') }}
        </template>
      </el-table-column>
      <el-table-column :label="t('cloud.shareManage.columnCreateTime')" width="180">
        <template #default="{ row }">
          {{ formatDate(row.createTime) }}
        </template>
      </el-table-column>
      <el-table-column :label="t('cloud.shareManage.columnActions')" width="250" fixed="right">
        <template #default="{ row }">
          <div class="action-buttons">
            <el-button
              v-if="row.status === SHARE_STATUS.ACTIVE"
              link
              type="primary"
              @click="handleCopyLink(row)"
            >
              {{ t('cloud.shareManage.copyLink') }}
            </el-button>
            <el-button
              v-if="row.status === SHARE_STATUS.ACTIVE"
              link
              type="primary"
              @click="handleEdit(row)"
            >
              {{ t('cloud.shareManage.edit') }}
            </el-button>
            <el-button
              v-if="row.status === SHARE_STATUS.ACTIVE"
              link
              type="danger"
              @click="handleCancel(row)"
            >
              {{ t('cloud.shareManage.cancelShare') }}
            </el-button>
          </div>
        </template>
      </el-table-column>
      </el-table>
    </div>

    <!-- 分页 -->
    <Pagination
      class="cloud-manage-pagination"
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>

  <!-- 编辑对话框 -->
  <Dialog v-model="editDialogVisible" :title="t('cloud.shareManage.editDialogTitle')" width="500px">
    <el-form ref="editFormRef" :model="editForm" label-width="100px">
      <el-form-item :label="t('cloud.share.passwordLabel')">
        <el-input v-model="editForm.password" :placeholder="t('cloud.shareManage.editPasswordPlaceholder')" style="width: 200px">
          <template #append>
            <el-button @click="editForm.password = generateSharePassword()">{{ t('cloud.share.passwordRandom') }}</el-button>
          </template>
        </el-input>
      </el-form-item>
      <el-form-item :label="t('cloud.share.expireLabel')">
        <el-date-picker v-model="editForm.expireTime" type="datetime" :placeholder="t('cloud.shareManage.editExpirePlaceholder')" />
      </el-form-item>
      <el-form-item :label="t('cloud.shareManage.editDownloadLimit')">
        <el-input-number v-model="editForm.maxDownloadCount" :min="0" />
        <span class="ml-8px text-gray-400">{{ t('cloud.shareManage.editDownloadLimitTip') }}</span>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="editDialogVisible = false">{{ t('common.cancel') }}</el-button>
      <el-button type="primary" :loading="editLoading" @click="submitEdit">{{ t('cloud.shareManage.editConfirm') }}</el-button>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox, ElForm } from 'element-plus'
import type { CloudShareVO } from '@/api/infra/cloud/types'
import * as CloudShareApi from '@/api/infra/cloud/share'
import {
  SHARE_STATUS,
  SHARE_STATUS_OPTIONS,
  RESOURCE_TYPE,
  generateSharePassword
} from '@/utils/cloudDrive/constants'
import { getFileIcon, getFileColor } from '@/utils/cloudDrive/icons'
import { formatDate } from '@/utils/formatTime'
import { useClipboard } from '@vueuse/core'
import { useI18n } from '@/hooks/web/useI18n'

defineOptions({ name: 'CloudShareManage' })

const { t } = useI18n()
const { copy } = useClipboard()

// 查询参数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 20,
  status: undefined,
  resourceName: undefined
})
const queryFormRef = ref<InstanceType<typeof ElForm>>()

// 列表数据
const loading = ref(false)
const list = ref<CloudShareVO[]>([])
const total = ref(0)
const selectedIds = ref<number[]>([])

// 编辑对话框
const editDialogVisible = ref(false)
const editLoading = ref(false)
const editFormRef = ref()
const editForm = reactive({
  id: 0,
  password: '',
  expireTime: null as Date | null,
  maxDownloadCount: 0
})

// 获取扩展名
const getExtension = (name: string) => {
  const parts = name.split('.')
  return parts.length > 1 ? parts[parts.length - 1] : ''
}

// 获取状态类型
const getStatusType = (status: number) => {
  switch (status) {
    case SHARE_STATUS.ACTIVE: return 'success'
    case SHARE_STATUS.EXPIRED: return 'info'
    case SHARE_STATUS.CANCELLED: return 'danger'
    default: return ''
  }
}

// 获取状态标签
const getStatusLabel = (status: number) => {
  switch (status) {
    case SHARE_STATUS.ACTIVE: return t('cloud.shareManage.statusActive')
    case SHARE_STATUS.EXPIRED: return t('cloud.shareManage.statusExpired')
    case SHARE_STATUS.CANCELLED: return t('cloud.shareManage.statusCancelled')
    default: return ''
  }
}

// 获取列表
const getList = async () => {
  loading.value = true
  try {
    const data = await CloudShareApi.getCloudSharePage(queryParams)
    list.value = data.list || []
    total.value = data.total || 0
  } finally {
    loading.value = false
  }
}

// 搜索
const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

// 重置
const resetQuery = () => {
  queryFormRef.value?.resetFields()
  handleQuery()
}

// 选择变化
const handleSelectionChange = (selection: CloudShareVO[]) => {
  selectedIds.value = selection.map((s) => s.id)
}

// 检查行是否可选（已取消的分享不可选）
const checkSelectable = (row: CloudShareVO) => {
  return row.status === SHARE_STATUS.ACTIVE
}

// 复制链接
const handleCopyLink = async (row: CloudShareVO) => {
  const link = CloudShareApi.getCloudShareLink(row.shareCode)
  let text = link
  if (row.password) {
    text += `\n提取码: ${row.password}`
  }
  await copy(text)
  ElMessage.success(t('cloud.shareManage.copyToClipboardSuccess'))
}

// 编辑
const handleEdit = (row: CloudShareVO) => {
  editForm.id = row.id
  editForm.password = row.password || ''
  editForm.expireTime = row.expireTime
  editForm.maxDownloadCount = row.maxDownloadCount || 0
  editDialogVisible.value = true
}

// 提交编辑
const submitEdit = async () => {
  editLoading.value = true
  try {
    // 处理过期时间：如果是 Date 对象转为时间戳
    let expireTime = editForm.expireTime
    if (expireTime instanceof Date) {
      expireTime = expireTime.getTime() as any
    }
    
    await CloudShareApi.updateCloudShare({
      id: editForm.id,
      password: editForm.password || null,
      expireTime: expireTime,
      maxDownloadCount: editForm.maxDownloadCount || null
    })
    ElMessage.success(t('cloud.shareManage.updateSuccess'))
    editDialogVisible.value = false
    getList()
  } finally {
    editLoading.value = false
  }
}

// 取消分享
const handleCancel = async (row: CloudShareVO) => {
  try {
    await ElMessageBox.confirm(t('cloud.shareManage.cancelConfirm'), t('common.confirmTitle'), { type: 'warning' })
    await CloudShareApi.cancelCloudShare(row.id)
    ElMessage.success(t('cloud.shareManage.cancelSuccess'))
    getList()
  } catch (error: any) {
    if (error !== 'cancel') console.error(error)
  }
}

// 批量取消
const handleBatchCancel = async () => {
  if (selectedIds.value.length === 0) return
  try {
    await ElMessageBox.confirm(t('cloud.shareManage.cancelBatchConfirm', { count: selectedIds.value.length }), t('common.confirmTitle'), { type: 'warning' })
    await CloudShareApi.batchCancelCloudShare(selectedIds.value)
    ElMessage.success(t('cloud.shareManage.cancelSuccess'))
    selectedIds.value = []
    getList()
  } catch (error: any) {
    if (error !== 'cancel') console.error(error)
  }
}

onMounted(() => {
  getList()
})
</script>

<style lang="scss" src="../styles/cloud-drive-premium.scss"></style>

<style lang="scss" scoped>
.resource-cell {
  display: flex;
  align-items: center;

  .resource-icon {
    margin-right: 8px;
    font-size: 18px;
  }
}

.action-buttons {
  display: flex;
  flex-wrap: nowrap;
  gap: 4px;
}
</style>
