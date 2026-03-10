<template>
  <Dialog v-model="dialogVisible" :title="t('cloud.uploadDialog.title')" width="500px">
    <div class="upload-dialog">
      <el-upload
        ref="uploadRef"
        v-model:file-list="fileList"
        class="upload-area"
        drag
        multiple
        :auto-upload="false"
        :on-change="handleChange"
        :on-remove="handleRemove"
        :accept="acceptTypes"
      >
        <div class="upload-content">
          <Icon icon="ep:upload-filled" :size="48" color="#C0C4CC" />
          <div class="el-upload__text">
            {{ t('cloud.uploadDialog.dragTip') }}<em>{{ t('cloud.uploadDialog.dragTipEm') }}</em>
          </div>
          <div class="el-upload__tip">
            {{ t('cloud.uploadDialog.limitTip', { size: maxSizeText }) }}
          </div>
        </div>
      </el-upload>

      <!-- 上传进度 -->
      <div v-if="uploading" class="upload-progress">
        <div class="progress-header">
          <span>{{ t('cloud.uploadDialog.progressText', { uploaded: uploadedCount, total: totalCount }) }}</span>
          <span>{{ uploadProgress }}%</span>
        </div>
        <el-progress :percentage="uploadProgress" :show-text="false" />
      </div>
    </div>

    <template #footer>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
      <el-button
        type="primary"
        :loading="uploading"
        :disabled="fileList.length === 0"
        @click="handleUpload"
      >
        {{ uploading ? t('cloud.uploadDialog.uploading') : t('cloud.uploadDialog.startUpload') }}
      </el-button>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { ElUpload, UploadFile, UploadFiles } from 'element-plus'
import * as CloudFileApi from '@/api/infra/cloud/file'
import { useCloudTransferStore } from '@/store/modules/cloudTransfer'
import { useI18n } from '@/hooks/web/useI18n'

defineOptions({ name: 'CloudUploadDialog' })

const { t } = useI18n()
const transferStore = useCloudTransferStore()

const props = withDefaults(
  defineProps<{
    folderId: number | null
    spaceType: number
    deptId?: number | null
    maxSize?: number // MB
  }>(),
  {
    maxSize: 100
  }
)

const emit = defineEmits<{
  (e: 'success'): void
}>()

// 对话框显示状态
const dialogVisible = ref(false)

// 上传相关
const uploadRef = ref<InstanceType<typeof ElUpload>>()
const fileList = ref<UploadFile[]>([])
const uploading = ref(false)
const uploadedCount = ref(0)
const totalCount = ref(0)

// 最大文件大小文本
const maxSizeText = computed(() => {
  if (props.maxSize >= 1024) {
    return `${props.maxSize / 1024}GB`
  }
  return `${props.maxSize}MB`
})

// 接受的文件类型（不限制）
const acceptTypes = ''

// 上传进度
const uploadProgress = computed(() => {
  if (totalCount.value === 0) return 0
  return Math.round((uploadedCount.value / totalCount.value) * 100)
})

// 文件变化
const handleChange = (file: UploadFile, files: UploadFiles) => {
  // 验证文件大小
  if (file.raw && file.raw.size > props.maxSize * 1024 * 1024) {
    ElMessage.warning(t('cloud.uploadDialog.fileExceed', { name: file.name, size: maxSizeText.value }))
    const index = fileList.value.findIndex((f) => f.uid === file.uid)
    if (index > -1) {
      fileList.value.splice(index, 1)
    }
  }
}

// 移除文件
const handleRemove = () => {}

// 开始上传
const handleUpload = async () => {
  if (fileList.value.length === 0) return

  uploading.value = true
  uploadedCount.value = 0
  totalCount.value = fileList.value.length

  let successCount = 0
  const failedFiles: string[] = []

  for (const file of fileList.value) {
    if (!file.raw) continue

    const taskId = transferStore.addUploadTask(file.name)

    // 添加重试机制，最多重试 2 次
    let retryCount = 0
    const maxRetries = 2
    let success = false

    while (retryCount <= maxRetries && !success) {
      try {
        const result = await CloudFileApi.directUploadCloudFile({
          file: file.raw,
          folderId: props.folderId,
          spaceType: props.spaceType,
          deptId: props.deptId,
          onUploadProgress: (e) => {
            const pct = e.total ? Math.round((e.loaded / e.total) * 100) : 0
            transferStore.updateUploadTask(taskId, { progress: pct })
          }
        })
        success = true
        successCount++
        uploadedCount.value++
        transferStore.updateUploadTask(taskId, {
          status: 'done',
          progress: 100,
          fileId: result?.id,
          fileSize: result?.size,
          createTime: result?.createTime ? new Date(result.createTime).getTime() : undefined,
          creator: result?.userName
        })
      } catch (error) {
        retryCount++
        if (retryCount > maxRetries) {
          console.error(`upload failed: ${file.name}`, error)
          failedFiles.push(file.name)
          transferStore.updateUploadTask(taskId, {
            status: 'failed',
            error: (error as Error)?.message || t('cloud.uploadDialog.uploadFail', { files: file.name })
          })
        } else {
          // 重试前等待一小段时间
          await new Promise((resolve) => setTimeout(resolve, 500))
        }
      }
    }
  }

  uploading.value = false

  // 显示结果
  if (failedFiles.length > 0) {
    ElMessage.error(t('cloud.uploadDialog.uploadFail', { files: failedFiles.join(', ') }))
  }
  if (successCount > 0) {
    ElMessage.success(t('cloud.uploadDialog.uploadSuccess', { count: successCount }))
    emit('success')
  }

  dialogVisible.value = false
  fileList.value = []
}

// 打开对话框
const open = () => {
  fileList.value = []
  uploadedCount.value = 0
  totalCount.value = 0
  uploading.value = false
  dialogVisible.value = true
}

// 暴露方法
defineExpose({ open })
</script>

<style lang="scss" scoped>
.upload-dialog {
  .upload-area {
    :deep(.el-upload) {
      width: 100%;
    }

    :deep(.el-upload-dragger) {
      width: 100%;
      padding: 40px 20px;
    }
  }

  .upload-content {
    display: flex;
    flex-direction: column;
    align-items: center;

    .el-upload__text {
      margin-top: 16px;
      font-size: 14px;
      color: var(--el-text-color-regular);

      em {
        color: var(--el-color-primary);
        font-style: normal;
      }
    }

    .el-upload__tip {
      margin-top: 8px;
      font-size: 12px;
      color: var(--el-text-color-secondary);
    }
  }

  .upload-progress {
    margin-top: 20px;
    padding: 12px;
    background: var(--el-fill-color-lighter);
    border-radius: 4px;

    .progress-header {
      display: flex;
      justify-content: space-between;
      margin-bottom: 8px;
      font-size: 13px;
      color: var(--el-text-color-regular);
    }
  }
}
</style>
