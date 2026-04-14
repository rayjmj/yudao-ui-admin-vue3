<template>
  <ContentWrap>
    <div class="ai-review-page">
      <el-row :gutter="20">
        <!-- ========== 左侧：历史记录列表 ========== -->
        <el-col :span="7">
          <div class="history-panel">
            <div class="history-header">
              <span class="history-title">
                <Icon icon="ep:clock" class="mr-4px" />
                审查记录
              </span>
              <!-- 只在查看历史记录详情时，才显示"新建审查"按钮 -->
              <el-button
                v-if="!showUpload"
                type="primary"
                size="small"
                @click="handleNewReview"
              >
                <Icon icon="ep:plus" class="mr-4px" />
                新建审查
              </el-button>
            </div>

            <!-- History list -->
            <div v-loading="historyLoading" class="history-list">
              <div v-if="historyList.length === 0 && !historyLoading" class="history-empty">
                <Icon icon="ep:document" :size="40" color="#c0c4cc" />
                <span>暂无审查记录</span>
                <span class="text-12px">上传合同文档开始第一次审查</span>
              </div>
              <div
                v-for="item in historyList"
                :key="item.id"
                class="history-item"
                :class="{ active: activeReviewId === item.id }"
                @click="handleLoadReview(item)"
              >
                <div class="history-item-header">
                  <Icon icon="ep:document" :size="14" class="mr-4px flex-shrink-0" color="#909399" />
                  <span class="history-item-name" :title="item.fileName">{{ item.fileName }}</span>
                  <!-- 点击查看提示 -->
                  <Icon
                    icon="ep:arrow-right"
                    :size="12"
                    class="history-item-arrow"
                    color="#c0c4cc"
                  />
                </div>
                <div class="history-item-meta">
                  <span>{{ formatDate(item.createTime) }}</span>
                  <el-tag
                    v-if="item.status === 1 && item.overallScore"
                    :type="getScoreType(item.overallScore)"
                    size="small"
                    effect="plain"
                  >
                    {{ item.overallScore }}分
                  </el-tag>
                  <el-tag v-else-if="item.status === 1" type="success" size="small" effect="plain">
                    已完成
                  </el-tag>
                  <el-tag v-else-if="item.status === 0" type="warning" size="small" effect="plain">
                    审查中
                  </el-tag>
                  <el-tag v-else-if="item.status === 2" type="danger" size="small" effect="plain">
                    失败
                  </el-tag>
                </div>
              </div>
            </div>
          </div>
        </el-col>

        <!-- ========== 右侧：审查内容区 ========== -->
        <el-col :span="17">
          <div class="review-panel">
            <!-- 新建审查 / 上传区域 -->
            <div v-if="showUpload" class="upload-section">
              <div class="upload-header">
                <Icon icon="ep:document-checked" color="#626aef" :size="22" class="mr-8px" />
                <h3 class="m-0 text-16px">智能合同审查</h3>
              </div>
              <p class="text-13px text-gray-400 mt-8px mb-16px">
                上传合同文档，AI 将自动分析合同条款，识别风险点并提供修改建议。
              </p>
              <el-upload
                :auto-upload="true"
                :show-file-list="false"
                :before-upload="handleBeforeUpload"
                :http-request="handleUploadAndReview"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                :drag="true"
                class="w-full"
              >
                <div class="upload-dragger-content">
                  <Icon icon="ep:upload-filled" :size="40" color="#c0c4cc" />
                  <span class="text-15px text-gray-600 mt-10px font-bold">
                    拖拽或点击上传合同文档
                  </span>
                  <span class="text-12px text-gray-400 mt-4px">
                    支持 PDF、Word、图片格式，最大 20MB
                  </span>
                </div>
              </el-upload>
            </div>

            <!-- 审查结果展示 -->
            <div v-else>
              <!-- 文件名 + 操作 -->
              <div class="review-header">
                <div class="flex items-center">
                  <el-tag type="info" effect="plain" size="large">
                    <Icon icon="ep:document" class="mr-4px" />
                    {{ fileName }}
                  </el-tag>
                  <el-tag
                    v-if="activeReviewId && !reviewing"
                    type="info"
                    effect="plain"
                    size="small"
                    class="ml-8px"
                  >
                    历史记录
                  </el-tag>
                </div>
                <div class="flex items-center gap-8px">
                  <el-button
                    v-if="reviewing"
                    type="danger"
                    size="small"
                    @click="handleStopReview"
                  >
                    <Icon icon="ep:close" class="mr-4px" />
                    停止审查
                  </el-button>
                  <el-button
                    v-else
                    type="primary"
                    size="small"
                    plain
                    @click="handleNewReview"
                  >
                    <Icon icon="ep:plus" class="mr-4px" />
                    新建审查
                  </el-button>
                </div>
              </div>

              <!-- 审查报告详情 -->
              <div v-if="detailLoading" class="detail-loading">
                <el-icon class="is-loading" :size="24" color="#626aef">
                  <Icon icon="ep:loading" />
                </el-icon>
                <span class="text-14px text-gray-400 mt-8px">加载审查报告中...</span>
              </div>
              <ReviewReport v-else :content="reviewContent" :reviewing="reviewing" />
            </div>
          </div>
        </el-col>
      </el-row>
    </div>
  </ContentWrap>
</template>

<script lang="ts" setup>
import type { UploadRawFile } from 'element-plus'
import { ContractAiApi, type ContractReviewVO } from '@/api/crm/contract/ai'
import ReviewReport from './components/ReviewReport.vue'
import { formatDate } from '@/utils/formatTime'

defineOptions({ name: 'ContractAiReviewPage' })

const message = useMessage()

// ==================== State ====================
const reviewing = ref(false)
const reviewContent = ref('')
const fileName = ref('')
const uploadedFile = ref<File | null>(null)
const abortCtrl = ref<AbortController>()
const showUpload = ref(true)
const activeReviewId = ref<number | null>(null)
const detailLoading = ref(false)

// History
const historyLoading = ref(false)
const historyList = ref<ContractReviewVO[]>([])

// ==================== History ====================
const loadHistory = async () => {
  historyLoading.value = true
  try {
    historyList.value = await ContractAiApi.getMyReviewHistory()
  } catch (e) {
    console.error('Failed to load review history:', e)
  } finally {
    historyLoading.value = false
  }
}

/** Click a history record → load full review report on the right side */
const handleLoadReview = async (item: ContractReviewVO) => {
  activeReviewId.value = item.id
  showUpload.value = false
  fileName.value = item.fileName || '未知文件'
  reviewing.value = false

  // If the list already includes the review content, use it directly
  if (item.reviewContent) {
    reviewContent.value = item.reviewContent
    return
  }

  // Otherwise, fetch the full detail from the server
  detailLoading.value = true
  reviewContent.value = ''
  try {
    const detail = await ContractAiApi.getReviewDetail(item.id)
    reviewContent.value = detail.reviewContent || '暂无审查内容'
  } catch (e) {
    message.error('加载审查详情失败')
    reviewContent.value = ''
  } finally {
    detailLoading.value = false
  }
}

/** New review — reset state and show upload area */
const handleNewReview = () => {
  activeReviewId.value = null
  showUpload.value = true
  reviewContent.value = ''
  fileName.value = ''
  uploadedFile.value = null
}

// ==================== Upload & Review ====================

const handleBeforeUpload = (file: UploadRawFile): boolean => {
  if (file.size > 20 * 1024 * 1024) {
    message.warning('文件大小不能超过 20MB')
    return false
  }
  return true
}

const handleUploadAndReview = ({ file }: { file: File }) => {
  uploadedFile.value = file
  fileName.value = file.name
  showUpload.value = false
  handleStartReview()
}

const handleStartReview = () => {
  if (!uploadedFile.value) return

  reviewing.value = true
  reviewContent.value = ''
  activeReviewId.value = null
  abortCtrl.value = new AbortController()

  const formData = new FormData()
  formData.append('file', uploadedFile.value)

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
      message.error('审查失败，请重试')
      console.error('Contract review SSE error:', err)
      throw err
    },
    onClose: () => {
      reviewing.value = false
      // Refresh history after review completes
      loadHistory()
    },
    ctrl: abortCtrl.value
  })
}

const handleStopReview = () => {
  abortCtrl.value?.abort()
  reviewing.value = false
}

// ==================== Helpers ====================

const getScoreType = (score: number) => {
  if (score >= 80) return 'success'
  if (score >= 60) return 'warning'
  return 'danger'
}

// ==================== Lifecycle ====================

onMounted(() => {
  loadHistory()
})

onBeforeUnmount(() => {
  abortCtrl.value?.abort()
})
</script>

<style lang="scss" scoped>
.ai-review-page {
  min-height: calc(100vh - 200px);

  :deep(.el-upload) {
    width: 100%;
  }

  :deep(.el-upload-dragger) {
    width: 100%;
    padding: 0;
    border-radius: 10px;
  }
}

// ==================== Left: History Panel ====================
.history-panel {
  background: var(--el-bg-color);
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
  overflow: hidden;
  height: calc(100vh - 200px);
  display: flex;
  flex-direction: column;
}

.history-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-bottom: 1px solid var(--el-border-color-lighter);
  flex-shrink: 0;
}

.history-title {
  display: flex;
  align-items: center;
  font-size: 14px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.history-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}

.history-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  color: #c0c4cc;
  gap: 8px;
  font-size: 13px;
}

.history-item {
  padding: 10px 12px;
  border-radius: 6px;
  cursor: pointer;
  margin-bottom: 4px;
  transition: all 0.15s;
  border: 1px solid transparent;

  &:hover {
    background: var(--el-fill-color-light);

    .history-item-arrow {
      opacity: 1;
      color: var(--el-color-primary) !important;
    }
  }

  &.active {
    background: var(--el-color-primary-light-9);
    border-color: var(--el-color-primary-light-7);

    .history-item-arrow {
      opacity: 1;
      color: var(--el-color-primary) !important;
    }
  }
}

.history-item-header {
  display: flex;
  align-items: center;
  font-size: 13px;
  color: var(--el-text-color-primary);
  margin-bottom: 4px;
}

.history-item-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
}

.history-item-arrow {
  flex-shrink: 0;
  opacity: 0;
  transition: opacity 0.15s;
  margin-left: 4px;
}

.history-item-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: var(--el-text-color-secondary);
  padding-left: 18px;
}

// ==================== Right: Review Panel ====================
.review-panel {
  min-height: calc(100vh - 200px);
}

.upload-section {
  padding: 20px;
}

.upload-header {
  display: flex;
  align-items: center;
}

.upload-dragger-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 50px 20px;
}

.review-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.detail-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
}
</style>
