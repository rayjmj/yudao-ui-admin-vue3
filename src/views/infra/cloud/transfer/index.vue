<template>
  <ContentWrap>
    <!-- 工具栏：Tab与搜索同一行靠左 -->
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
        <el-table :data="filteredDownloadTasks" style="width: 100%">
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
        <el-table-column :label="t('common.operate')" width="80" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.status === 'done' || row.status === 'failed'"
              link
              type="primary"
              @click="handleDownload(row)"
            >
              {{ t('cloud.fileList.download') }}
            </el-button>
          </template>
        </el-table-column>
        </el-table>
      </div>
      <div v-if="filteredDownloadTasks.length > 0" class="cloud-transfer-clear transfer-clear">
        <el-button link type="primary" @click="transferStore.clearDownloadTasks()">
          {{ t('cloud.transfer.clearDownload') }}
        </el-button>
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
import { ref, computed, onMounted } from 'vue'
import { useCloudTransferStore } from '@/store/modules/cloudTransfer'
import * as CloudFileApi from '@/api/infra/cloud/file'
import { formatFileSize } from '@/utils/cloudDrive/constants'
import { getFileIcon, getFileColor } from '@/utils/cloudDrive/icons'
import { formatDate } from '@/utils/formatTime'
import { ElMessage } from 'element-plus'
import { useI18n } from '@/hooks/web/useI18n'

defineOptions({ name: 'CloudTransfer' })

const { t } = useI18n()

const transferStore = useCloudTransferStore()
const subTab = ref<'download' | 'upload'>('download')
const searchKeyword = ref('')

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

const handleDownload = async (row: { fileId: number; fileName: string }) => {
  try {
    await CloudFileApi.downloadCloudFile(row.fileId, row.fileName)
    ElMessage.success(t('cloud.messages.downloadStart'))
  } catch (e) {
    ElMessage.error(t('cloud.messages.downloadFail'))
  }
}

const handleDownloadUpload = async (row: { fileId?: number; fileName: string }) => {
  if (!row.fileId) return
  try {
    await CloudFileApi.downloadCloudFile(row.fileId, row.fileName)
    ElMessage.success(t('cloud.messages.downloadStart'))
  } catch (e) {
    ElMessage.error(t('cloud.messages.downloadFail'))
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
