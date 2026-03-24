<template>
  <ContentWrap>
    <!-- 工具栏（与文件页 CloudFileList 一致：左侧 Tab，右侧搜索） -->
    <div class="transfer-toolbar">
      <div class="toolbar-left">
        <el-radio-group v-model="subTab">
          <el-radio-button value="download">
            {{ t('cloud.transfer.tabDownload') }}
          </el-radio-button>
          <el-radio-button value="upload">
            {{ t('cloud.transfer.tabUpload') }}
          </el-radio-button>
        </el-radio-group>
      </div>
      <div class="toolbar-right">
        <!-- 搜索（与 CloudFileList 同款） -->
        <el-input
          v-model="searchKeyword"
          :placeholder="t('cloud.transfer.searchPlaceholder')"
          clearable
          style="width: 200px"
          @keyup.enter="handleSearch"
        >
          <template #prefix>
            <Icon icon="ep:search" />
          </template>
        </el-input>
      </div>
    </div>

    <!-- 下载记录 -->
    <div v-show="subTab === 'download'" class="transfer-section">
      <div
        v-if="filteredDownloadTasks.length === 0"
        class="empty-state"
      >
        <Icon icon="ep:download" :size="80" color="var(--el-text-color-placeholder)" class="empty-icon" />
        <div class="empty-text">
          {{
            searchKeyword
              ? t('cloud.transfer.emptyDownloadFiltered')
              : t('cloud.transfer.emptyDownloadTitle')
          }}
        </div>
        <div v-if="!searchKeyword" class="empty-hint">
          {{ t('cloud.transfer.emptyDownloadHint') }}
        </div>
      </div>
      <el-table v-else :data="filteredDownloadTasks" style="width: 100%">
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
      <div v-if="filteredDownloadTasks.length > 0" class="transfer-clear">
        <el-button link type="primary" @click="transferStore.clearDownloadTasks()">
          {{ t('cloud.transfer.clearDownload') }}
        </el-button>
      </div>
    </div>

    <!-- 上传记录 -->
    <div v-show="subTab === 'upload'" class="transfer-section">
      <div
        v-if="filteredUploadTasks.length === 0"
        class="empty-state"
      >
        <Icon icon="ep:upload-filled" :size="80" color="var(--el-text-color-placeholder)" class="empty-icon" />
        <div class="empty-text">
          {{
            searchKeyword
              ? t('cloud.transfer.emptyUploadFiltered')
              : t('cloud.transfer.emptyUploadTitle')
          }}
        </div>
        <div v-if="!searchKeyword" class="empty-hint">
          {{ t('cloud.transfer.emptyUploadHint') }}
        </div>
      </div>
      <el-table v-else :data="filteredUploadTasks" style="width: 100%">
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
      <div v-if="filteredUploadTasks.length > 0" class="transfer-clear">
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

<style lang="scss" scoped>
.transfer-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
  flex-wrap: wrap;
  gap: 12px;

  .toolbar-left {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .toolbar-right {
    display: flex;
    align-items: center;
    gap: 12px;
  }
}

.transfer-section {
  min-height: 300px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 24px;
  color: var(--el-text-color-secondary);

  .empty-icon {
    margin-bottom: 16px;
    opacity: 0.6;
  }

  .empty-text {
    font-size: 16px;
    margin-bottom: 8px;
  }

  .empty-hint {
    font-size: 14px;
    color: var(--el-text-color-placeholder);
  }
}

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

.transfer-clear {
  margin-top: 24px;
  text-align: center;
}
</style>
