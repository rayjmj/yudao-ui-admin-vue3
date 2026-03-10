<template>
  <Dialog
    v-model="dialogVisible"
    :title="previewTitle"
    width="80%"
    :fullscreen="isFullscreen"
    class="cloud-file-preview-dialog"
  >
    <template #header>
      <div class="preview-header">
        <span class="preview-title">{{ previewTitle }}</span>
        <div class="preview-actions">
          <el-button text @click="handleDownload">
            <Icon icon="ep:download" />
          </el-button>
          <el-button text @click="isFullscreen = !isFullscreen">
            <Icon :icon="isFullscreen ? 'ep:close-bold' : 'ep:full-screen'" />
          </el-button>
        </div>
      </div>
    </template>

    <div class="preview-content" v-loading="loading">
      <!-- 图片预览 -->
      <template v-if="previewType === 'image'">
        <div class="image-preview">
          <el-image
            :src="fileUrl"
            fit="contain"
            :preview-src-list="[fileUrl]"
            :initial-index="0"
            @error="handleImageError"
          >
            <template #error>
              <div class="image-error">
                <Icon icon="ep:picture-filled" :size="60" color="#909399" />
                <div class="error-text">{{ t('cloud.preview.imageLoadError') }}</div>
                <div class="error-url">{{ fileUrl }}</div>
              </div>
            </template>
          </el-image>
        </div>
      </template>

      <!-- PDF预览 -->
      <template v-else-if="previewType === 'pdf'">
        <iframe :src="fileUrl" class="pdf-preview"></iframe>
      </template>

      <!-- 视频预览 -->
      <template v-else-if="previewType === 'video'">
        <div class="video-preview">
          <video :src="fileUrl" controls autoplay class="video-player">
            {{ t('cloud.preview.videoNotSupported') }}
          </video>
        </div>
      </template>

      <!-- 音频预览 -->
      <template v-else-if="previewType === 'audio'">
        <div class="audio-preview">
          <Icon icon="mdi:music-circle" :size="120" color="#409EFF" />
          <div class="audio-name">{{ file?.name }}</div>
          <audio :src="fileUrl" controls autoplay class="audio-player">
            {{ t('cloud.preview.audioNotSupported') }}
          </audio>
        </div>
      </template>

      <!-- 文本预览 -->
      <template v-else-if="previewType === 'text'">
        <div class="text-preview">
          <pre>{{ textContent }}</pre>
        </div>
      </template>

      <!-- 不支持预览 -->
      <template v-else>
        <div class="unsupported-preview">
          <Icon
            :icon="getFileIcon(file?.extension || '')"
            :size="80"
            :color="getFileColor(file?.extension || '')"
          />
          <div class="file-name">{{ file?.name }}</div>
          <div class="file-size">{{ formatFileSize(file?.size || 0) }}</div>
          <div class="unsupported-tip">{{ t('cloud.preview.unsupportedTip') }}</div>
          <el-button type="primary" @click="handleDownload">
            <Icon icon="ep:download" class="mr-5px" />
            {{ t('cloud.preview.downloadFile') }}
          </el-button>
        </div>
      </template>
    </div>

    <!-- 底部信息栏 -->
    <div class="preview-footer">
      <div class="file-info">
        <span>{{ t('cloud.preview.sizeLabel', { size: formatFileSize(file?.size || 0) }) }}</span>
        <el-divider direction="vertical" />
        <span>{{ t('cloud.preview.uploaderLabel', { name: file?.userName || '-' }) }}</span>
        <el-divider direction="vertical" />
        <span>{{ t('cloud.preview.uploadTimeLabel', { time: formatDate(file?.createTime) }) }}</span>
      </div>
    </div>
  </Dialog>
</template>

<script lang="ts" setup>
import { ref, computed } from 'vue'
import type { CloudFileVO } from '@/api/infra/cloud/types'
import * as CloudFileApi from '@/api/infra/cloud/file'
import {
  formatFileSize,
  isImageFile,
  isVideoFile,
  isAudioFile,
  isPdfFile
} from '@/utils/cloudDrive/constants'
import { getFileIcon, getFileColor } from '@/utils/cloudDrive/icons'
import { downloadFile } from '@/utils/cloudDrive/download'
import { formatDate } from '@/utils/formatTime'
import { useCloudTransferStore } from '@/store/modules/cloudTransfer'
import { useI18n } from '@/hooks/web/useI18n'

defineOptions({ name: 'CloudFilePreview' })

const { t } = useI18n()

// 对话框状态
const dialogVisible = ref(false)
const loading = ref(false)
const isFullscreen = ref(false)

// 当前预览的文件
const file = ref<CloudFileVO | null>(null)
const fileUrl = ref('')
const textContent = ref('')

// 预览标题
const previewTitle = computed(() => file.value?.name || t('cloud.preview.title'))

// 预览类型
const previewType = computed(() => {
  if (!file.value) return 'unsupported'
  const ext = file.value.extension || ''

  if (isImageFile(ext)) return 'image'
  if (isPdfFile(ext)) return 'pdf'
  if (isVideoFile(ext)) return 'video'
  if (isAudioFile(ext)) return 'audio'

  // 文本文件
  const textExtensions = ['txt', 'md', 'json', 'xml', 'yaml', 'yml', 'log', 'csv', 'html', 'css', 'js', 'ts', 'vue', 'py', 'java', 'go', 'sql', 'sh']
  if (textExtensions.includes(ext.toLowerCase())) return 'text'

  return 'unsupported'
})

// 打开预览
const open = async (fileData: CloudFileVO) => {
  file.value = fileData
  textContent.value = ''
  dialogVisible.value = true
  loading.value = true

  try {
    // 获取预览URL（可能需要签名）
    const previewUrl = await CloudFileApi.getCloudFilePreviewUrl(fileData.id)
    fileUrl.value = previewUrl || fileData.url

    // 如果是文本文件，加载内容
    if (previewType.value === 'text') {
      try {
        const response = await fetch(fileUrl.value)
        textContent.value = await response.text()
      } catch (error) {
        console.error('加载文本内容失败:', error)
        textContent.value = t('cloud.preview.textLoadFail')
      }
    }
  } catch (error) {
    console.error('获取预览URL失败:', error)
    // 降级使用原始URL
    fileUrl.value = fileData.url
  } finally {
    loading.value = false
  }
}

// 下载文件
const transferStore = useCloudTransferStore()
const handleDownload = async () => {
  if (!file.value) return
  const taskId = transferStore.addDownloadTask(
    file.value.id,
    file.value.name,
    file.value.size,
    file.value.userName
  )
  try {
    await downloadFile(file.value.url, file.value.name)
    transferStore.updateDownloadTask(taskId, { status: 'done' })
  } catch (err) {
    transferStore.updateDownloadTask(taskId, {
      status: 'failed',
      error: (err as Error)?.message || t('cloud.messages.downloadFail')
    })
    throw err
  }
}

// 图片加载失败
const handleImageError = () => {
  console.error('图片加载失败，URL:', fileUrl.value)
}

// 暴露方法
defineExpose({ open })
</script>

<style lang="scss" scoped>
.cloud-file-preview-dialog {
  :deep(.el-dialog__header) {
    padding: 0;
    margin: 0;
  }

  :deep(.el-dialog__body) {
    padding: 0;
    height: 70vh;
    display: flex;
    flex-direction: column;
  }
}

.preview-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 20px;
  border-bottom: 1px solid var(--el-border-color-lighter);

  .preview-title {
    font-size: 16px;
    font-weight: 500;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .preview-actions {
    display: flex;
    gap: 8px;
  }
}

.preview-content {
  flex: 1;
  overflow: auto;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--el-fill-color-lighter);
}

.image-preview {
  max-width: 100%;
  max-height: 100%;
  padding: 20px;

  :deep(.el-image) {
    max-width: 100%;
    max-height: calc(70vh - 120px);

    img {
      max-width: 100%;
      max-height: calc(70vh - 120px);
      object-fit: contain;
    }
  }

  .image-error {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 40px;
    color: var(--el-text-color-secondary);

    .error-text {
      margin-top: 16px;
      font-size: 14px;
    }

    .error-url {
      margin-top: 8px;
      font-size: 12px;
      color: var(--el-text-color-placeholder);
      word-break: break-all;
      max-width: 400px;
      text-align: center;
    }
  }
}

.pdf-preview {
  width: 100%;
  height: 100%;
  border: none;
}

.video-preview {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #000;

  .video-player {
    max-width: 100%;
    max-height: 100%;
  }
}

.audio-preview {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40px;

  .audio-name {
    margin-top: 20px;
    font-size: 18px;
    font-weight: 500;
  }

  .audio-player {
    margin-top: 30px;
    width: 400px;
  }
}

.text-preview {
  width: 100%;
  height: 100%;
  overflow: auto;
  padding: 20px;
  background: var(--el-bg-color);

  pre {
    margin: 0;
    font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
    font-size: 14px;
    line-height: 1.6;
    white-space: pre-wrap;
    word-wrap: break-word;
  }
}

.unsupported-preview {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40px;

  .file-name {
    margin-top: 20px;
    font-size: 18px;
    font-weight: 500;
  }

  .file-size {
    margin-top: 8px;
    font-size: 14px;
    color: var(--el-text-color-secondary);
  }

  .unsupported-tip {
    margin-top: 20px;
    font-size: 14px;
    color: var(--el-text-color-secondary);
  }

  .el-button {
    margin-top: 24px;
  }
}

.preview-footer {
  padding: 12px 20px;
  border-top: 1px solid var(--el-border-color-lighter);
  background: var(--el-bg-color);

  .file-info {
    font-size: 13px;
    color: var(--el-text-color-secondary);
  }
}
</style>
