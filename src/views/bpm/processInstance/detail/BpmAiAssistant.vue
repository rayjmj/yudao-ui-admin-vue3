<template>
  <div v-if="taskId" class="ai-assistant">
    <!-- Collapsed bar / Header -->
    <div class="ai-assistant-header" @click="collapsed = !collapsed">
      <div class="ai-assistant-header-left">
        <div class="ai-assistant-icon">
          <Icon icon="ep:magic-stick" :size="16" color="#fff" />
        </div>
        <span class="ai-assistant-title">{{ t('bpm.ai.title') }}</span>
        <div v-if="analyzing" class="ai-assistant-badge analyzing">
          <el-icon class="is-loading" :size="12"><Icon icon="ep:loading" /></el-icon>
          <span>{{ t('bpm.ai.analyzing') }}</span>
        </div>
        <div v-else-if="analysisFailed && !analysisResult" class="ai-assistant-badge failed">
          <Icon icon="ep:warning-filled" :size="12" />
          <span>分析失败</span>
        </div>
        <div v-else-if="analysisResult && !analyzing" class="ai-assistant-badge done">
          <Icon icon="ep:circle-check-filled" :size="12" />
          <span>分析完成</span>
        </div>
      </div>
      <div class="ai-assistant-header-right">
        <el-button
          v-if="!analyzing && analysisResult"
          size="small"
          text
          @click.stop="startAnalysis"
        >
          <Icon icon="ep:refresh" class="mr-4px" />
          {{ t('bpm.ai.reanalyze') }}
        </el-button>
        <el-button
          v-if="analyzing"
          size="small"
          text
          type="danger"
          @click.stop="stopAnalysis"
        >
          <Icon icon="ep:close" class="mr-4px" />
          {{ t('bpm.ai.stopAnalysis') }}
        </el-button>
        <Icon
          :icon="collapsed ? 'ep:arrow-down' : 'ep:arrow-up'"
          class="ai-assistant-toggle"
          :size="14"
        />
      </div>
    </div>

    <!-- Expandable content -->
    <el-collapse-transition>
      <div v-show="!collapsed" class="ai-assistant-body">
        <!-- Loading state -->
        <div v-if="analyzing && !analysisResult" class="ai-loading">
          <div class="ai-loading-dots">
            <span></span><span></span><span></span>
          </div>
          <p class="ai-loading-text">AI 正在分析审批内容，请稍候...</p>
        </div>

        <!-- Initial state — prompt user to start analysis -->
        <div v-else-if="!analysisResult && !analysisFailed" class="ai-initial">
          <div class="ai-initial-icon">
            <Icon icon="ep:cpu" :size="36" color="#626aef" />
          </div>
          <p class="ai-initial-text">AI 可以帮您快速分析审批内容，识别风险并给出建议</p>
          <el-button type="primary" @click="startAnalysis">
            <Icon icon="ep:magic-stick" class="mr-4px" />
            {{ t('bpm.ai.startAnalysis') }}
          </el-button>
        </div>

        <!-- Error state -->
        <div v-else-if="analysisFailed && !analysisResult" class="ai-error">
          <Icon icon="ep:warning-filled" :size="32" color="#f56c6c" />
          <p class="ai-error-text">{{ t('bpm.ai.analysisFailed') }}</p>
          <el-button type="primary" size="small" plain @click="startAnalysis">
            <Icon icon="ep:refresh" class="mr-4px" />
            {{ t('bpm.ai.reanalyze') }}
          </el-button>
        </div>

        <!-- Analysis result -->
        <template v-if="analysisResult">
          <div class="ai-result-content">
            <MarkdownView :content="analysisResult" />
          </div>

          <!-- Streaming indicator -->
          <div v-if="analyzing" class="ai-streaming">
            <el-icon class="is-loading" :size="12"><Icon icon="ep:loading" /></el-icon>
            <span>正在生成中...</span>
          </div>

          <!-- Fill comment action -->
          <div v-if="!analyzing && draftComment" class="ai-action-bar">
            <div class="ai-action-hint">
              <Icon icon="ep:chat-line-round" :size="14" class="mr-4px" />
              <span>AI 参考意见可一键填入审批框</span>
            </div>
            <el-button type="primary" size="small" @click="handleFillComment">
              <Icon icon="ep:document-copy" class="mr-4px" />
              {{ t('bpm.ai.fillComment') }}
            </el-button>
          </div>

          <!-- Disclaimer -->
          <div v-if="!analyzing" class="ai-disclaimer">
            {{ t('bpm.ai.disclaimer') }}
          </div>
        </template>
      </div>
    </el-collapse-transition>
  </div>
</template>

<script lang="ts" setup>
import { BpmAiApi, BpmAiAnalysisReq } from '@/api/bpm/ai'
import MarkdownView from '@/components/MarkdownView/index.vue'

defineOptions({ name: 'BpmAiAssistant' })

const { t } = useI18n()

const props = defineProps<{
  processInstanceId: string
  taskId: string
  formData: Record<string, any>
  processInstance: any
}>()

const emit = defineEmits<{
  'fill-comment': [comment: string]
}>()

// State
const analyzing = ref(false)
const analysisFailed = ref(false)
const analysisResult = ref('')
const collapsed = ref(true)
const abortCtrl = ref<AbortController>()

/** Extract draft comment from the markdown result */
const draftComment = computed(() => {
  if (!analysisResult.value) return ''
  const patterns = [
    /##\s*[💬]?\s*参考意见\s*\n([\s\S]*?)(?=\n##|---|\n\*|$)/i,
    /##\s*Draft\s*Comment\s*\n([\s\S]*?)(?=\n##|$)/i
  ]
  for (const pattern of patterns) {
    const match = analysisResult.value.match(pattern)
    if (match) return match[1].trim()
  }
  return ''
})

/** Start SSE streaming analysis */
const startAnalysis = async () => {
  analyzing.value = true
  analysisFailed.value = false
  analysisResult.value = ''
  collapsed.value = false
  abortCtrl.value = new AbortController()

  const data: BpmAiAnalysisReq = {
    processInstanceId: props.processInstanceId,
    taskId: props.taskId,
    formData: props.formData || {}
  }

  BpmAiApi.analyzeStream({
    data,
    onMessage: (res: any) => {
      try {
        const { code, data: chunk, msg } = JSON.parse(res.data)
        if (code === 0 && chunk) {
          analysisResult.value += chunk
        } else if (code !== 0) {
          analysisFailed.value = true
          console.error('BPM AI analyze error:', msg)
        }
      } catch (e) {
        // Ignore non-JSON messages
      }
    },
    onError: (err: any) => {
      analyzing.value = false
      analysisFailed.value = true
      console.error('BPM AI SSE error:', err)
      throw err
    },
    onClose: () => {
      analyzing.value = false
    },
    ctrl: abortCtrl.value
  })
}

const stopAnalysis = () => {
  abortCtrl.value?.abort()
  analyzing.value = false
}

const handleFillComment = () => {
  if (draftComment.value) {
    emit('fill-comment', draftComment.value)
  }
}

// No auto-trigger: user manually starts analysis via the button

onBeforeUnmount(() => {
  abortCtrl.value?.abort()
})
</script>

<style lang="scss" scoped>
.ai-assistant {
  margin-bottom: 8px;
  border-radius: 10px;
  border: 1px solid #e4e7ed;
  overflow: hidden;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
}

// ==================== Header ====================
.ai-assistant-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  cursor: pointer;
  transition: background 0.15s;
  background: linear-gradient(135deg, #f8f9ff 0%, #f0f5ff 100%);

  &:hover {
    background: linear-gradient(135deg, #f0f3ff 0%, #e8f0ff 100%);
  }
}

.ai-assistant-header-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.ai-assistant-icon {
  width: 28px;
  height: 28px;
  border-radius: 7px;
  background: linear-gradient(135deg, #626aef, #8b5cf6);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.ai-assistant-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.ai-assistant-badge {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 10px;

  &.analyzing {
    color: #e6a23c;
    background: #fdf6ec;
  }

  &.done {
    color: #67c23a;
    background: #f0f9eb;
  }

  &.failed {
    color: #f56c6c;
    background: #fef0f0;
  }
}

.ai-assistant-header-right {
  display: flex;
  align-items: center;
  gap: 4px;
}

.ai-assistant-toggle {
  color: #909399;
  margin-left: 4px;
}

// ==================== Body ====================
.ai-assistant-body {
  padding: 16px;
  border-top: 1px solid #ebeef5;
}

// Loading
.ai-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24px 0;
}

// Initial state
.ai-initial {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 28px 0;
  gap: 12px;
}

.ai-initial-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: linear-gradient(135deg, #f0f3ff 0%, #e8ecff 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.ai-initial-text {
  font-size: 13px;
  color: #909399;
  margin: 0;
  text-align: center;
}

.ai-loading-dots {
  display: flex;
  gap: 6px;

  span {
    width: 8px;
    height: 8px;
    background: #626aef;
    border-radius: 50%;
    animation: dot-pulse 1.4s ease-in-out infinite;

    &:nth-child(2) {
      animation-delay: 0.2s;
    }
    &:nth-child(3) {
      animation-delay: 0.4s;
    }
  }
}

@keyframes dot-pulse {
  0%, 80%, 100% {
    opacity: 0.3;
    transform: scale(0.8);
  }
  40% {
    opacity: 1;
    transform: scale(1);
  }
}

.ai-loading-text {
  margin-top: 12px;
  font-size: 13px;
  color: #909399;
}

// Error
.ai-error {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24px 0;
  gap: 10px;
}

.ai-error-text {
  font-size: 13px;
  color: #909399;
  margin: 0;
}

// Result
.ai-result-content {
  padding: 14px 16px;
  background: #fafbfc;
  border-radius: 8px;
  border: 1px solid #f0f2f5;
  line-height: 1.7;
  font-size: 13px;

  :deep(h2) {
    font-size: 14px;
    font-weight: 600;
    margin: 14px 0 6px;
    color: #303133;

    &:first-child {
      margin-top: 0;
    }
  }

  :deep(h3) {
    font-size: 13px;
    font-weight: 600;
    margin: 10px 0 4px;
  }

  :deep(ul), :deep(ol) {
    padding-left: 18px;
    margin: 4px 0;
  }

  :deep(li) {
    margin: 2px 0;
  }

  :deep(strong) {
    color: #303133;
  }

  :deep(blockquote) {
    border-left: 3px solid #626aef;
    padding: 8px 12px;
    margin: 8px 0;
    background: #f8f9ff;
    border-radius: 4px;
    color: #606266;
  }

  :deep(hr) {
    border: none;
    border-top: 1px dashed #e4e7ed;
    margin: 12px 0;
  }
}

// Streaming indicator
.ai-streaming {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 8px;
  font-size: 12px;
  color: #909399;
}

// Action bar
.ai-action-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 12px;
  padding: 10px 14px;
  background: linear-gradient(135deg, #f0f5ff 0%, #f8f9ff 100%);
  border-radius: 8px;
  border: 1px solid #d9e4ff;
}

.ai-action-hint {
  display: flex;
  align-items: center;
  font-size: 13px;
  color: #606266;
}

// Disclaimer
.ai-disclaimer {
  margin-top: 10px;
  text-align: center;
  font-size: 11px;
  color: #c0c4cc;
  font-style: italic;
}
</style>
