<template>
  <ContentWrap>
    <!-- 工具栏（与文件页 CloudFileList 一致：左侧 Tab，右侧搜索） -->
    <div class="transfer-toolbar">
      <div class="toolbar-left">
        <el-radio-group v-model="subTab">
          <el-radio-button value="download">下载记录</el-radio-button>
          <el-radio-button value="upload">上传记录</el-radio-button>
        </el-radio-group>
      </div>
      <div class="toolbar-right">
        <!-- 搜索（与 CloudFileList 同款） -->
        <el-input
          v-model="searchKeyword"
          placeholder="搜索文件名"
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
        <div class="empty-text">{{ searchKeyword ? '未找到匹配的下载记录' : '暂无下载记录' }}</div>
        <div v-if="!searchKeyword" class="empty-hint">在文件列表点击「下载」后，记录将显示在此</div>
      </div>
      <el-table v-else :data="filteredDownloadTasks" style="width: 100%">
        <el-table-column label="名称" min-width="220" show-overflow-tooltip>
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
        <el-table-column label="大小" width="120" align="right">
          <template #default="{ row }">
            {{ row.fileSize != null ? formatFileSize(row.fileSize) : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="修改时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.addTime) }}
          </template>
        </el-table-column>
        <el-table-column label="创建者" width="120">
          <template #default="{ row }">
            {{ row.creator || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="80" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.status === 'done' || row.status === 'failed'"
              link
              type="primary"
              @click="handleDownload(row)"
            >
              下载
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <div v-if="filteredDownloadTasks.length > 0" class="transfer-clear">
        <el-button link type="primary" @click="transferStore.clearDownloadTasks()">
          清空下载记录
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
        <div class="empty-text">{{ searchKeyword ? '未找到匹配的上传记录' : '暂无上传记录' }}</div>
        <div v-if="!searchKeyword" class="empty-hint">上传照片或文件后，记录将显示在此</div>
      </div>
      <el-table v-else :data="filteredUploadTasks" style="width: 100%">
        <el-table-column label="名称" min-width="220" show-overflow-tooltip>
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
        <el-table-column label="大小" width="120" align="right">
          <template #default="{ row }">
            {{ row.fileSize != null ? formatFileSize(row.fileSize) : (row.status === 'uploading' ? '上传中...' : '-') }}
          </template>
        </el-table-column>
        <el-table-column label="修改时间" width="180">
          <template #default="{ row }">
            {{ row.createTime ? formatDate(row.createTime) : formatDate(row.addTime) }}
          </template>
        </el-table-column>
        <el-table-column label="创建者" width="120">
          <template #default="{ row }">
            {{ row.creator || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <span v-if="row.status === 'uploading'" style="color: #1890ff">上传中</span>
            <span v-else-if="row.status === 'done'" style="color: #52c41a">已完成</span>
            <span v-else style="color: #ff4d4f">失败</span>
          </template>
        </el-table-column>
      </el-table>
      <div v-if="filteredUploadTasks.length > 0" class="transfer-clear">
        <el-button link type="primary" @click="transferStore.clearUploadTasks()">
          清空上传记录
        </el-button>
      </div>
    </div>
  </ContentWrap>
</template>

<script lang="ts" setup>
import { ref, computed } from 'vue'
import { useCloudTransferStore } from '@/store/modules/cloudTransfer'
import * as CloudFileApi from '@/api/infra/cloud/file'
import { formatFileSize } from '@/utils/cloudDrive/constants'
import { getFileIcon, getFileColor } from '@/utils/cloudDrive/icons'
import { formatDate } from '@/utils/formatTime'
import { ElMessage } from 'element-plus'

defineOptions({ name: 'CloudTransfer' })

const transferStore = useCloudTransferStore()
const subTab = ref<'download' | 'upload'>('download')
const searchKeyword = ref('')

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
    ElMessage.success('开始下载')
  } catch (e) {
    ElMessage.error('下载失败')
  }
}

const handleDownloadUpload = async (row: { fileId?: number; fileName: string }) => {
  if (!row.fileId) return
  try {
    await CloudFileApi.downloadCloudFile(row.fileId, row.fileName)
    ElMessage.success('开始下载')
  } catch (e) {
    ElMessage.error('下载失败')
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
