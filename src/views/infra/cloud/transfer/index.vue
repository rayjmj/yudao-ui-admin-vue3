<template>
  <ContentWrap>
    <!-- 工具栏：下载记录下，搜索框右侧为批量下载 / 删除 -->
    <div class="cloud-transfer-toolbar transfer-toolbar">
      <div class="toolbar-left">
        <el-radio-group v-model="subTab">
          <el-radio-button value="download">
            {{ t('cloud.transfer.tabDownload') }}
          </el-radio-button>
          <el-radio-button value="upload">
            {{ t('cloud.transfer.tabUpload') }}
          </el-radio-button>
        </el-radio-group>
        <el-divider direction="vertical" class="transfer-toolbar-divider" />
        <el-input
          v-model="searchKeyword"
          class="transfer-search-input"
          :placeholder="t('cloud.transfer.searchPlaceholder')"
          clearable
          @keyup.enter="handleSearch"
        >
          <template #prefix>
            <Icon icon="ep:search" />
          </template>
        </el-input>
        <template v-if="subTab === 'download'">
          <el-button
            v-hasPermi="['infra:cloud:file:query']"
            type="primary"
            :disabled="!canDownloadSelected"
            @click="handleBatchDownloadSelected"
          >
            <Icon icon="ep:download" class="mr-5px" />
            {{ t('cloud.transfer.download') }}
          </el-button>
          <el-button
            v-hasPermi="['infra:cloud:file:query']"
            type="danger"
            plain
            :disabled="selectedDownloadTasks.length === 0"
            @click="handleBatchDeleteDownload"
          >
            <Icon icon="ep:delete" class="mr-5px" />
            {{ t('cloud.transfer.deleteSelected') }}
          </el-button>
        </template>
      </div>
    </div>

    <!-- 下载记录 -->
    <div v-show="subTab === 'download'" class="cloud-transfer-section transfer-section">
      <div
        v-if="filteredDownloadTasks.length === 0"
        class="cloud-empty-state"
      >
        <Icon icon="ep:download" :size="72" class="cloud-empty-state__icon" />
        <div class="cloud-empty-state__title">
          {{
            searchKeyword
              ? t('cloud.transfer.emptyDownloadFiltered')
              : t('cloud.transfer.emptyDownloadTitle')
          }}
        </div>
        <div v-if="!searchKeyword" class="cloud-empty-state__hint">
          {{ t('cloud.transfer.emptyDownloadHint') }}
        </div>
      </div>
      <div v-else class="cloud-table-shell">
        <el-table
          ref="downloadTableRef"
          :data="filteredDownloadTasks"
          row-key="id"
          style="width: 100%"
          @selection-change="onDownloadSelectionChange"
        >
        <el-table-column type="selection" width="48" />
        <el-table-column
          :label="t('cloud.transfer.columnName')"
          min-width="220"
          show-overflow-tooltip
        >
          <template #default="{ row }">
            <div class="file-name-cell">
              <Icon
                :icon="getFileIcon(getExtension(row.fileName))"
                :color="getFileColor(getExtension(row.fileName))"
                class="file-icon"
              />
              <span>{{ row.fileName }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column
          :label="t('cloud.transfer.columnSize')"
          width="120"
          align="right"
        >
          <template #default="{ row }">
            {{ row.fileSize != null ? formatFileSize(row.fileSize) : '-' }}
          </template>
        </el-table-column>
        <el-table-column :label="t('cloud.transfer.columnTime')" width="180">
          <template #default="{ row }">
            {{ formatDate(row.addTime) }}
          </template>
        </el-table-column>
        <el-table-column :label="t('cloud.transfer.columnCreator')" width="120">
          <template #default="{ row }">
            {{ row.creator || '-' }}
          </template>
        </el-table-column>
        </el-table>
      </div>
    </div>

    <!-- 上传记录 -->
    <div v-show="subTab === 'upload'" class="cloud-transfer-section transfer-section">
      <div
        v-if="filteredUploadTasks.length === 0"
        class="cloud-empty-state"
      >
        <Icon icon="ep:upload-filled" :size="72" class="cloud-empty-state__icon" />
        <div class="cloud-empty-state__title">
          {{
            searchKeyword
              ? t('cloud.transfer.emptyUploadFiltered')
              : t('cloud.transfer.emptyUploadTitle')
          }}
        </div>
        <div v-if="!searchKeyword" class="cloud-empty-state__hint">
          {{ t('cloud.transfer.emptyUploadHint') }}
        </div>
      </div>
      <div v-else class="cloud-table-shell">
        <el-table :data="filteredUploadTasks" style="width: 100%">
        <el-table-column
          :label="t('cloud.transfer.columnName')"
          min-width="220"
          show-overflow-tooltip
        >
          <template #default="{ row }">
            <div class="file-name-cell">
              <Icon
                v-if="row.status === 'uploading'"
                icon="ep:loading"
                class="file-icon is-loading"
              />
              <Icon
                v-else
                :icon="getFileIcon(getExtension(row.fileName))"
                :color="getFileColor(getExtension(row.fileName))"
                class="file-icon"
              />
              <span>{{ row.fileName }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column
          :label="t('cloud.transfer.columnSize')"
          width="120"
          align="right"
        >
          <template #default="{ row }">
            {{
              row.fileSize != null
                ? formatFileSize(row.fileSize)
                : row.status === 'uploading'
                  ? t('cloud.transfer.statusUploading')
                  : '-'
            }}
          </template>
        </el-table-column>
        <el-table-column :label="t('cloud.transfer.columnTime')" width="180">
          <template #default="{ row }">
            {{ row.createTime ? formatDate(row.createTime) : formatDate(row.addTime) }}
          </template>
        </el-table-column>
        <el-table-column :label="t('cloud.transfer.columnCreator')" width="120">
          <template #default="{ row }">
            {{ row.creator || '-' }}
          </template>
        </el-table-column>
        <el-table-column :label="t('cloud.transfer.columnStatus')" width="100">
          <template #default="{ row }">
            <span v-if="row.status === 'uploading'" style="color: #1890ff">
              {{ t('cloud.transfer.statusUploading') }}
            </span>
            <span v-else-if="row.status === 'done'" style="color: #52c41a">
              {{ t('cloud.transfer.statusDone') }}
            </span>
            <span v-else style="color: #ff4d4f">
              {{ t('cloud.transfer.statusFailed') }}
            </span>
          </template>
        </el-table-column>
        </el-table>
      </div>
      <div v-if="filteredUploadTasks.length > 0" class="cloud-transfer-clear transfer-clear">
        <el-button link type="primary" @click="transferStore.clearUploadTasks()">
          {{ t('cloud.transfer.clearUpload') }}
        </el-button>
      </div>
    </div>
  </ContentWrap>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useCloudTransferStore, type DownloadTask } from '@/store/modules/cloudTransfer'
import * as CloudFileApi from '@/api/infra/cloud/file'
import * as TransferRecordApi from '@/api/infra/cloud/transfer'
import { formatFileSize } from '@/utils/cloudDrive/constants'
import { getFileIcon, getFileColor } from '@/utils/cloudDrive/icons'
import { formatDate } from '@/utils/formatTime'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useI18n } from '@/hooks/web/useI18n'
import type { ElTable } from 'element-plus'

defineOptions({ name: 'CloudTransfer' })

const { t } = useI18n()

const transferStore = useCloudTransferStore()
const subTab = ref<'download' | 'upload'>('download')
const searchKeyword = ref('')
const downloadTableRef = ref<InstanceType<typeof ElTable>>()
const selectedDownloadTasks = ref<DownloadTask[]>([])

// 页面挂载时从后端加载历史记录
onMounted(() => {
  transferStore.loadHistory()
})

const getExtension = (name: string) => {
  const parts = name.split('.')
  return parts.length > 1 ? parts[parts.length - 1] : ''
}

const filteredDownloadTasks = computed(() => {
  const kw = searchKeyword.value.trim().toLowerCase()
  if (!kw) return transferStore.downloadTasks
  return transferStore.downloadTasks.filter((t) =>
    t.fileName.toLowerCase().includes(kw)
  )
})

const filteredUploadTasks = computed(() => {
  const kw = searchKeyword.value.trim().toLowerCase()
  if (!kw) return transferStore.uploadTasks
  return transferStore.uploadTasks.filter((t) =>
    t.fileName.toLowerCase().includes(kw)
  )
})

const handleSearch = () => {
  // 搜索为前端过滤，无额外逻辑
}

const onDownloadSelectionChange = (rows: DownloadTask[]) => {
  selectedDownloadTasks.value = rows
}

const canDownloadSelected = computed(() =>
  selectedDownloadTasks.value.some((r) => r.status === 'done' || r.status === 'failed')
)

watch([subTab, searchKeyword], () => {
  selectedDownloadTasks.value = []
  downloadTableRef.value?.clearSelection()
})

const handleBatchDeleteDownload = async () => {
  const rows = selectedDownloadTasks.value
  if (rows.length === 0) return
  try {
    await ElMessageBox.confirm(
      t('cloud.transfer.deleteDownloadConfirm', { count: rows.length }),
      t('common.confirmTitle'),
      { type: 'warning', confirmButtonText: t('common.ok'), cancelButtonText: t('common.cancel') }
    )
  } catch {
    return
  }
  const backendIds: number[] = []
  for (const row of rows) {
    if (row.id.startsWith('db-dl-')) {
      const n = Number(row.id.slice('db-dl-'.length))
      if (!Number.isNaN(n)) backendIds.push(n)
    }
  }
  if (backendIds.length > 0) {
    try {
      await TransferRecordApi.deleteTransferRecords(backendIds)
    } catch {
      ElMessage.error(t('cloud.transfer.deleteFail'))
      return
    }
  }
  for (const row of rows) {
    transferStore.removeDownloadTask(row.id)
  }
  selectedDownloadTasks.value = []
  downloadTableRef.value?.clearSelection()
  ElMessage.success(t('cloud.transfer.deleteSuccess'))
}

const handleBatchDownloadSelected = async () => {
  const rows = selectedDownloadTasks.value.filter(
    (r) => r.status === 'done' || r.status === 'failed'
  )
  if (rows.length === 0) return
  let fail = 0
  for (const row of rows) {
    try {
      await CloudFileApi.downloadCloudFile(row.fileId, row.fileName)
    } catch {
      fail++
    }
  }
  if (fail === 0) {
    ElMessage.success(t('cloud.messages.downloadStart'))
  } else if (fail === rows.length) {
    ElMessage.error(t('cloud.messages.downloadFail'))
  } else {
    ElMessage.warning(t('cloud.transfer.batchDownloadPartial', { ok: rows.length - fail, fail }))
  }
}
</script>

<style lang="scss" src="../styles/cloud-drive-premium.scss"></style>

<style lang="scss" scoped>
.file-name-cell {
  display: flex;
  align-items: center;
  gap: 8px;

  .file-icon {
    flex-shrink: 0;

    &.is-loading {
      animation: rotating 1s linear infinite;
    }
  }
}

@keyframes rotating {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

</style>
