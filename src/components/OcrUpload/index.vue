<template>
  <div class="ocr-upload-wrapper">
    <div class="ocr-upload-area">
      <div class="ocr-upload-icon">
        <Icon icon="ep:upload-filled" :size="20" color="#409eff" />
      </div>
      <div class="ocr-upload-content">
        <span class="ocr-upload-tip">{{ tip || t('ocr.defaultTip') }}</span>
      </div>
      <div class="ocr-upload-action">
        <!-- Single file upload -->
        <el-upload
          v-if="!multiple"
          :auto-upload="true"
          :show-file-list="false"
          :before-upload="handleBeforeUpload"
          :http-request="handleSingleUpload"
          :accept="accept"
        >
          <el-button type="primary" :loading="parsing" size="small">
            <Icon v-if="!parsing" icon="ep:upload-filled" class="mr-4px" />
            {{ parsing ? t('ocr.parsing') : t('ocr.uploadAndParse') }}
          </el-button>
        </el-upload>

        <!-- Batch file upload -->
        <template v-else>
          <el-upload
            ref="batchUploadRef"
            :auto-upload="false"
            :show-file-list="false"
            :before-upload="handleBeforeUpload"
            :on-change="handleBatchFileChange"
            :accept="accept"
            multiple
          >
            <el-button type="primary" size="small" plain>
              <Icon icon="ep:folder-opened" class="mr-4px" />
              {{ t('ocr.selectFiles') }}
            </el-button>
          </el-upload>
          <el-button
            v-if="selectedFiles.length > 0"
            type="success"
            size="small"
            :loading="parsing"
            class="ml-8px"
            @click="handleBatchUpload"
          >
            <Icon v-if="!parsing" icon="ep:upload-filled" class="mr-4px" />
            {{ parsing ? t('ocr.batchParsing') : `${t('ocr.batchParse')} (${selectedFiles.length})` }}
          </el-button>
        </template>
      </div>
    </div>

    <!-- Selected files preview (batch mode) -->
    <div v-if="multiple && selectedFiles.length > 0" class="ocr-upload-files">
      <el-tag
        v-for="(file, index) in selectedFiles"
        :key="index"
        closable
        size="small"
        class="mr-6px mb-4px"
        @close="handleRemoveFile(index)"
      >
        {{ file.name }}
      </el-tag>
    </div>

    <!-- OCR result success hint -->
    <div v-if="lastResult" class="ocr-upload-result">
      <Icon icon="ep:circle-check-filled" :size="14" color="#67c23a" class="mr-4px" />
      <span>{{ t('ocr.parseSuccess') }}</span>
      <span v-if="lastResult.confidence" class="ocr-upload-confidence">
        {{ t('ocr.confidence') }}: {{ lastResult.confidence }}%
      </span>
      <el-button
        v-if="lastResult.fileUrl"
        link
        type="primary"
        size="small"
        class="ml-8px"
        @click="handlePreview"
      >
        {{ t('ocr.viewOriginal') }}
      </el-button>
    </div>
  </div>

  <!-- Image preview dialog -->
  <OcrPreview v-model="previewVisible" :file-url="previewUrl" />
</template>

<script lang="ts" setup>
import type { UploadRawFile, UploadInstance } from 'element-plus'
import OcrPreview from './OcrPreview.vue'

defineOptions({ name: 'OcrUpload' })

const { t } = useI18n()
const message = useMessage()

const props = defineProps({
  /** Accepted file types, default: images and PDF */
  accept: {
    type: String,
    default: '.jpg,.jpeg,.png,.pdf'
  },
  /** Max file size in MB */
  maxSize: {
    type: Number,
    default: 10
  },
  /** Enable batch upload mode */
  multiple: {
    type: Boolean,
    default: false
  },
  /** Parse API function — receives FormData, returns parsed result */
  parseApi: {
    type: Function,
    required: true
  },
  /** Tip text displayed in the alert */
  tip: {
    type: String,
    default: ''
  }
})

const emit = defineEmits<{
  parsed: [result: any] // Single file parse completed
  'batch-parsed': [results: any[]] // Batch parse completed
}>()

// State
const parsing = ref(false)
const lastResult = ref<any>(null)
const selectedFiles = ref<File[]>([])
const previewVisible = ref(false)
const previewUrl = ref('')
const batchUploadRef = ref<UploadInstance>()

/** File validation before upload */
const handleBeforeUpload = (file: UploadRawFile): boolean => {
  // Validate file size
  if (file.size > props.maxSize * 1024 * 1024) {
    message.warning(t('ocr.fileTooLarge', { size: props.maxSize }))
    return false
  }
  return true
}

/** Single file upload → OCR parse → emit result (reuses Resume AI parse pattern) */
const handleSingleUpload = async ({ file }: { file: File }) => {
  parsing.value = true
  lastResult.value = null
  try {
    const fd = new FormData()
    fd.append('file', file)
    const result = await props.parseApi(fd)
    lastResult.value = result
    emit('parsed', result)
    message.success(t('ocr.parseSuccess'))
  } catch {
    message.error(t('ocr.parseFailed'))
  } finally {
    parsing.value = false
  }
}

/** Batch mode: collect files on change */
const handleBatchFileChange = (uploadFile: any) => {
  if (uploadFile.raw) {
    // Validate before adding
    if (uploadFile.raw.size > props.maxSize * 1024 * 1024) {
      message.warning(t('ocr.fileTooLarge', { size: props.maxSize }))
      return
    }
    selectedFiles.value.push(uploadFile.raw)
  }
}

/** Remove a file from batch selection */
const handleRemoveFile = (index: number) => {
  selectedFiles.value.splice(index, 1)
}

/** Batch upload → OCR parse → emit results */
const handleBatchUpload = async () => {
  if (selectedFiles.value.length === 0) {
    message.warning(t('ocr.noFilesSelected'))
    return
  }
  parsing.value = true
  lastResult.value = null
  try {
    const fd = new FormData()
    selectedFiles.value.forEach((file) => fd.append('files', file))
    const results = await props.parseApi(fd)
    emit('batch-parsed', results)
    message.success(t('ocr.batchParseSuccess', { count: results.length }))
    // Clear selection after successful batch parse
    selectedFiles.value = []
  } catch {
    message.error(t('ocr.parseFailed'))
  } finally {
    parsing.value = false
  }
}

/** Preview original file */
const handlePreview = () => {
  if (lastResult.value?.fileUrl) {
    previewUrl.value = lastResult.value.fileUrl
    previewVisible.value = true
  }
}
</script>

<style lang="scss" scoped>
.ocr-upload-wrapper {
  margin-bottom: 16px;
}

.ocr-upload-area {
  display: flex;
  align-items: center;
  padding: 10px 16px;
  background: #f0f5ff;
  border: 1px dashed #b3d4ff;
  border-radius: 6px;
  transition: all 0.2s;

  &:hover {
    border-color: #409eff;
    background: #e8f1ff;
  }
}

.ocr-upload-icon {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  background: #fff;
  border-radius: 6px;
  margin-right: 12px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06);
}

.ocr-upload-content {
  flex: 1;
  min-width: 0;
}

.ocr-upload-tip {
  font-size: 13px;
  color: #606266;
  line-height: 1.4;
}

.ocr-upload-action {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  margin-left: 16px;
}

.ocr-upload-files {
  margin-top: 8px;
  padding: 8px 12px;
  background: #fafafa;
  border-radius: 4px;
}

.ocr-upload-result {
  display: flex;
  align-items: center;
  margin-top: 8px;
  padding: 6px 12px;
  background: #f0f9eb;
  border-radius: 4px;
  font-size: 13px;
  color: #67c23a;
}

.ocr-upload-confidence {
  margin-left: 8px;
  color: #909399;
  font-size: 12px;
}
</style>
