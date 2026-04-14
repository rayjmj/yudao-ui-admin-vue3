<template>
  <div class="contract-ai-review">
    <!-- Upload area -->
    <el-card shadow="never" class="mb-16px">
      <div class="flex items-center justify-between">
        <div class="flex items-center">
          <Icon icon="ep:document" color="#626aef" class="mr-8px" :size="18" />
          <span class="font-bold text-14px">{{ t('crm.contract.ai.uploadTitle') }}</span>
        </div>
      </div>
      <div class="mt-12px">
        <el-upload
          :auto-upload="true"
          :show-file-list="false"
          :before-upload="handleBeforeUpload"
          :http-request="handleUploadAndReview"
          accept=".pdf,.doc,.docx"
          :drag="true"
          class="w-full"
        >
          <div class="flex flex-col items-center py-20px">
            <Icon icon="ep:upload-filled" :size="40" color="#c0c4cc" />
            <span class="text-14px text-gray-500 mt-8px">{{ t('crm.contract.ai.dragTip') }}</span>
            <span class="text-12px text-gray-400 mt-4px">{{ t('crm.contract.ai.formatTip') }}</span>
          </div>
        </el-upload>
      </div>

      <!-- Current file info -->
      <div v-if="fileName" class="mt-8px flex items-center gap-8px">
        <Icon icon="ep:document" color="#409eff" />
        <span class="text-13px">{{ fileName }}</span>
        <el-button
          type="primary"
          size="small"
          :loading="reviewing"
          @click="handleStartReview"
          :disabled="!fileName || reviewing"
        >
          <Icon icon="ep:search" class="mr-4px" />
          {{ reviewing ? t('crm.contract.ai.reviewing') : t('crm.contract.ai.startReview') }}
        </el-button>
        <el-button
          v-if="reviewing"
          type="danger"
          size="small"
          @click="handleStopReview"
        >
          {{ t('crm.contract.ai.stopReview') }}
        </el-button>
      </div>
    </el-card>

    <!-- Review result -->
    <ReviewReport :content="reviewContent" :reviewing="reviewing" />

    <!-- History reviews -->
    <el-card v-if="historyList.length > 0" shadow="never" class="mt-16px">
      <template #header>
        <span class="font-bold text-14px">{{ t('crm.contract.ai.reviewHistory') }}</span>
      </template>
      <el-timeline>
        <el-timeline-item
          v-for="item in historyList"
          :key="item.id"
          :timestamp="item.createTime"
          placement="top"
        >
          <el-link type="primary" @click="loadHistoryReview(item.id)">
            {{ item.fileName }}
          </el-link>
        </el-timeline-item>
      </el-timeline>
    </el-card>
  </div>
</template>

<script lang="ts" setup>
import type { UploadRawFile } from 'element-plus'
import { ContractAiApi, ContractReviewVO } from '@/api/crm/contract/ai'
import ReviewReport from '@/views/crm/contract/ai-review/components/ReviewReport.vue'

defineOptions({ name: 'ContractAiReview' })

const { t } = useI18n()
const message = useMessage()

const props = defineProps<{
  /** Contract ID for loading history and associating reviews */
  contractId?: number
}>()

// State
const reviewing = ref(false)
const reviewContent = ref('')
const fileName = ref('')
const uploadedFile = ref<File | null>(null)
const abortCtrl = ref<AbortController>()
const historyList = ref<ContractReviewVO[]>([])

/** File validation */
const handleBeforeUpload = (file: UploadRawFile): boolean => {
  if (file.size > 20 * 1024 * 1024) {
    message.warning(t('crm.contract.ai.fileTooLarge'))
    return false
  }
  return true
}

/** Handle file upload (just store the file, don't review yet) */
const handleUploadAndReview = ({ file }: { file: File }) => {
  uploadedFile.value = file
  fileName.value = file.name
  // Auto-start review
  handleStartReview()
}

/** Start the streaming review */
const handleStartReview = () => {
  if (!uploadedFile.value) return

  reviewing.value = true
  reviewContent.value = ''
  abortCtrl.value = new AbortController()

  const formData = new FormData()
  formData.append('file', uploadedFile.value)
  if (props.contractId) {
    formData.append('contractId', String(props.contractId))
  }

  ContractAiApi.reviewStream({
    data: formData,
    onMessage: (res: any) => {
      try {
        const { code, data, msg } = JSON.parse(res.data)
        if (code === 0 && data) {
          reviewContent.value += data
        } else if (code !== 0) {
          console.error('Contract review error:', msg)
        }
      } catch (e) {
        // Ignore non-JSON messages
      }
    },
    onError: (err: any) => {
      reviewing.value = false
      message.error(t('crm.contract.ai.reviewFailed'))
      console.error('Contract review SSE error:', err)
      throw err
    },
    onClose: () => {
      reviewing.value = false
      // Refresh history after review completes
      if (props.contractId) {
        loadHistory()
      }
    },
    ctrl: abortCtrl.value
  })
}

/** Stop the streaming review */
const handleStopReview = () => {
  abortCtrl.value?.abort()
  reviewing.value = false
}

/** Load review history */
const loadHistory = async () => {
  if (!props.contractId) return
  try {
    historyList.value = (await ContractAiApi.getReviewHistory(props.contractId)) || []
  } catch {
    // Silent fail for history loading
  }
}

/** Load a specific historical review */
const loadHistoryReview = async (reviewId: number) => {
  try {
    const detail = await ContractAiApi.getReviewDetail(reviewId)
    if (detail && detail.reviewContent) {
      reviewContent.value = detail.reviewContent
      fileName.value = detail.fileName || ''
    }
  } catch {
    message.error(t('crm.contract.ai.loadHistoryFailed'))
  }
}

/** Cleanup */
onBeforeUnmount(() => {
  abortCtrl.value?.abort()
})

/** Initialize: load history if contractId provided */
onMounted(() => {
  loadHistory()
})
</script>

<style lang="scss" scoped>
.contract-ai-review {
  padding: 16px;

  :deep(.el-upload) {
    width: 100%;
  }

  :deep(.el-upload-dragger) {
    width: 100%;
    padding: 0;
    border-radius: 8px;
  }
}
</style>
