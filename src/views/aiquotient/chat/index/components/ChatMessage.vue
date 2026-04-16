<template>
  <div class="aq-msg-row" :class="message.role === 'user' ? 'aq-msg-user' : 'aq-msg-ai'">
    <!-- 用户消息 -->
    <div v-if="message.role === 'user'" class="aq-msg-bubble aq-msg-bubble-user">
      <p class="whitespace-pre-wrap text-14px leading-relaxed">{{ message.content }}</p>
    </div>

    <!-- AI 回复 -->
    <div v-else class="aq-msg-bubble aq-msg-bubble-ai" :class="[isDark ? 'aq-bubble-dark' : 'aq-bubble-light', isThinkingOnly ? 'aq-bubble-compact' : '']">
      <!-- 头部标签 -->
      <div class="aq-ai-header">
        <div class="aq-ai-avatar">
          <Icon icon="ep:data-analysis" class="text-13px" />
        </div>
        <span class="aq-ai-label">AiQuotient</span>
        <div v-if="!message.finished && !message.errorMsg" class="aq-thinking-indicator">
          <span class="aq-thinking-dot"></span>
          <span class="aq-thinking-dot"></span>
          <span class="aq-thinking-dot"></span>
          <span class="aq-thinking-text">思考中</span>
        </div>
      </div>

      <!-- 错误信息 -->
      <div v-if="message.errorMsg" class="aq-error-block">
        <Icon icon="ep:warning-filled" class="text-16px flex-shrink-0" />
        <span>{{ message.errorMsg }}</span>
      </div>

      <!-- 图表 -->
      <div v-if="message.chartConfig" class="aq-section">
        <div class="aq-section-header">
          <div class="aq-section-tag aq-tag-chart">
            <Icon icon="ep:data-line" class="text-12px" />
            <span>数据可视化</span>
          </div>
        </div>
        <ChartRenderer :config="message.chartConfig" :sql-data="message.sqlData" :is-dark="isDark" />
      </div>

      <!-- 分析/摘要（打字机效果） -->
      <div v-if="message.analysis || typingText" class="aq-section">
        <div class="aq-section-header">
          <div class="aq-section-tag aq-tag-analysis">
            <Icon icon="ep:data-board" class="text-12px" />
            <span>数据分析</span>
          </div>
        </div>
        <div class="aq-analysis-content">
          <p class="whitespace-pre-wrap">
            {{ typingText }}<span v-if="isTyping" class="aq-cursor">|</span>
          </p>
        </div>
      </div>

      <!-- 预测/预判 -->
      <div v-if="message.predict" class="aq-section">
        <div class="aq-section-header">
          <div class="aq-section-tag aq-tag-predict">
            <Icon icon="ep:trend-charts" class="text-12px" />
            <span>趋势预测</span>
          </div>
        </div>
        <div class="aq-analysis-content">
          <p class="whitespace-pre-wrap">
            {{ typeof message.predict === 'object' ? message.predict.text : message.predict }}
          </p>
        </div>
      </div>

      <!-- 推荐问题 -->
      <div v-if="parsedQuestions.length > 0" class="aq-recommend-section">
        <div class="aq-recommend-label">
          <Icon icon="ep:guide" class="text-12px" />
          <span>你可能还想问</span>
        </div>
        <div class="aq-recommend-list">
          <button
            v-for="(q, i) in parsedQuestions"
            :key="i"
            class="aq-recommend-chip"
            @click="$emit('askQuestion', q)"
          >
            <Icon icon="ep:right" class="text-12px aq-chip-arrow" />
            {{ q }}
          </button>
        </div>
      </div>

      <!-- 用户反馈 + 导出 -->
      <div v-if="message.finished && message.role !== 'user'" class="aq-action-bar">
        <button class="aq-action-btn" :class="{ 'aq-action-active-green': message.feedback === 1 }" @click="handleFeedback(1)">
          <Icon icon="ep:thumb-up" class="text-13px" />
          <span>{{ message.feedback === 1 ? '已赞' : '有用' }}</span>
        </button>
        <button class="aq-action-btn" :class="{ 'aq-action-active-red': message.feedback === -1 }" @click="handleFeedback(-1)">
          <Icon icon="ep:thumb-down" class="text-13px" />
          <span>{{ message.feedback === -1 ? '已踩' : '无用' }}</span>
        </button>
        <div class="aq-action-divider"></div>
        <button class="aq-action-btn" @click="handleExport">
          <Icon icon="ep:download" class="text-13px" />
          <span>导出</span>
        </button>
      </div>
    </div>
  </div>
</template>
<script lang="ts" setup>
import ChartRenderer from './ChartRenderer.vue'

defineOptions({ name: 'ChatMessage' })

const props = defineProps<{
  message: any
  isDark?: boolean
  isNew?: boolean
}>()

const emit = defineEmits<{
  (e: 'askQuestion', q: string): void
  (e: 'feedback', recordId: number, feedback: number): void
  (e: 'export', recordId: number): void
}>()

const msg = useMessage()

// 仅在"思考中"状态（无任何内容输出）时收缩气泡宽度
const isThinkingOnly = computed(() =>
  !props.message.finished && !props.message.errorMsg &&
  !props.message.chartConfig && !props.message.analysis && !props.message.predict
)

const handleFeedback = (value: number) => {
  if (props.message.recordId) {
    emit('feedback', props.message.recordId, value)
  }
}

const handleExport = () => {
  if (props.message.recordId) {
    emit('export', props.message.recordId)
  }
}

// ===== 打字机效果 =====
const typingText = ref('')
const isTyping = ref(false)
let typingTimer: number | null = null

const startTyping = (fullText: string) => {
  if (typingTimer) clearInterval(typingTimer)
  typingText.value = ''
  isTyping.value = true
  let idx = 0
  typingTimer = window.setInterval(() => {
    if (idx < fullText.length) {
      // 每次追加 1-3 个字符以加速
      const chunk = Math.min(3, fullText.length - idx)
      typingText.value += fullText.substring(idx, idx + chunk)
      idx += chunk
    } else {
      if (typingTimer) clearInterval(typingTimer)
      isTyping.value = false
    }
  }, 20)
}

// 监听 analysis 变化
watch(
  () => props.message.analysis,
  (newVal) => {
    if (!newVal) return
    // 历史消息直接显示，新消息用打字机
    if (!props.isNew || props.message.finished) {
      typingText.value = newVal
      isTyping.value = false
    } else {
      startTyping(newVal)
    }
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  if (typingTimer) clearInterval(typingTimer)
})

const parsedQuestions = computed(() => {
  if (!props.message.recommendedQuestions) return []
  try {
    const parsed = JSON.parse(props.message.recommendedQuestions)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
})
</script>
<style scoped>
/* ===== 消息行布局 ===== */
.aq-msg-row {
  margin-bottom: 20px;
  display: flex;
  animation: aq-fade-in 0.3s ease;
}
@keyframes aq-fade-in {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}
.aq-msg-user {
  justify-content: flex-end;
}
.aq-msg-ai {
  justify-content: flex-start;
}

/* ===== 用户气泡 ===== */
.aq-msg-bubble-user {
  max-width: 75%;
  padding: 12px 18px;
  border-radius: 16px 16px 4px 16px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: #fff;
  box-shadow: 0 2px 12px rgba(99, 102, 241, 0.25);
}

/* ===== AI 气泡 ===== */
.aq-msg-bubble-ai {
  max-width: 88%;
  width: 100%;
  padding: 0;
  border-radius: 16px;
  overflow: hidden;
  transition: all 0.3s;
}
/* 思考中状态：气泡自适应内容宽度 */
.aq-bubble-compact {
  width: fit-content;
}
.aq-bubble-compact .aq-ai-header {
  padding: 10px 16px;
}
.aq-bubble-light {
  background: #fff;
  border: 1px solid rgba(0, 0, 0, 0.05);
  box-shadow: 0 1px 8px rgba(0, 0, 0, 0.04), 0 0 1px rgba(0, 0, 0, 0.06);
}
.aq-bubble-dark {
  background: rgba(30, 41, 59, 0.6);
  border: 1px solid rgba(255, 255, 255, 0.06);
  box-shadow: 0 1px 8px rgba(0, 0, 0, 0.2);
}

/* AI 头部 */
.aq-ai-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 14px 18px 0;
}
.aq-ai-avatar {
  width: 24px;
  height: 24px;
  border-radius: 7px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  flex-shrink: 0;
}
.aq-ai-label {
  font-size: 12px;
  font-weight: 600;
  color: #6366f1;
  letter-spacing: -0.2px;
}
.aq-bubble-dark .aq-ai-label {
  color: #a5b4fc;
}

/* 思考中动画 */
.aq-thinking-indicator {
  display: flex;
  align-items: center;
  gap: 3px;
  margin-left: 4px;
}
.aq-thinking-dot {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: #6366f1;
  animation: aq-think-bounce 1.2s ease-in-out infinite;
}
.aq-thinking-dot:nth-child(2) { animation-delay: 0.15s; }
.aq-thinking-dot:nth-child(3) { animation-delay: 0.3s; }
@keyframes aq-think-bounce {
  0%, 80%, 100% { opacity: 0.3; transform: scale(0.8); }
  40% { opacity: 1; transform: scale(1.1); }
}
.aq-thinking-text {
  font-size: 12px;
  color: #94a3b8;
  margin-left: 4px;
}

/* 错误块 */
.aq-error-block {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin: 12px 18px;
  padding: 12px 14px;
  border-radius: 10px;
  background: linear-gradient(135deg, rgba(239, 68, 68, 0.08), rgba(220, 38, 38, 0.04));
  border: 1px solid rgba(239, 68, 68, 0.15);
  color: #dc2626;
  font-size: 13px;
  line-height: 1.5;
}
.aq-bubble-dark .aq-error-block {
  background: rgba(239, 68, 68, 0.08);
  border-color: rgba(239, 68, 68, 0.2);
  color: #fca5a5;
}

/* ===== 内容区块 ===== */
.aq-section {
  margin: 14px 18px;
}
.aq-section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}
.aq-section-tag {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 10px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: -0.2px;
}
.aq-tag-sql {
  background: rgba(99, 102, 241, 0.08);
  color: #6366f1;
}
.aq-tag-data {
  background: rgba(34, 197, 94, 0.08);
  color: #16a34a;
}
.aq-tag-chart {
  background: rgba(245, 158, 11, 0.08);
  color: #d97706;
}
.aq-tag-analysis {
  background: rgba(59, 130, 246, 0.08);
  color: #2563eb;
}
.aq-tag-predict {
  background: rgba(168, 85, 247, 0.08);
  color: #9333ea;
}
.aq-bubble-dark .aq-tag-sql {
  background: rgba(129, 140, 248, 0.12);
  color: #a5b4fc;
}
.aq-bubble-dark .aq-tag-data {
  background: rgba(34, 197, 94, 0.12);
  color: #86efac;
}
.aq-bubble-dark .aq-tag-chart {
  background: rgba(245, 158, 11, 0.12);
  color: #fcd34d;
}
.aq-bubble-dark .aq-tag-analysis {
  background: rgba(59, 130, 246, 0.12);
  color: #93c5fd;
}
.aq-bubble-dark .aq-tag-predict {
  background: rgba(168, 85, 247, 0.12);
  color: #c4b5fd;
}

/* SQL 折叠切换按钮 */
.aq-sql-toggle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: none;
  background: transparent;
  cursor: pointer;
  padding: 0;
}
.aq-toggle-icon {
  color: #94a3b8;
  transition: transform 0.2s;
}
.aq-bubble-dark .aq-toggle-icon {
  color: #64748b;
}

/* 复制按钮 */
.aq-copy-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 10px;
  border-radius: 6px;
  border: none;
  background: rgba(0, 0, 0, 0.04);
  color: #64748b;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
}
.aq-copy-btn:hover {
  background: rgba(99, 102, 241, 0.1);
  color: #6366f1;
}
.aq-bubble-dark .aq-copy-btn {
  background: rgba(255, 255, 255, 0.06);
  color: #94a3b8;
}
.aq-bubble-dark .aq-copy-btn:hover {
  background: rgba(129, 140, 248, 0.15);
  color: #a5b4fc;
}

/* SQL 代码块 */
.aq-code-block {
  border-radius: 10px;
  overflow: hidden;
  background: #0f172a;
  border: 1px solid rgba(255, 255, 255, 0.06);
}
.aq-code-block pre {
  margin: 0;
  padding: 14px 16px;
  overflow-x: auto;
}
.aq-code-block code {
  font-family: 'JetBrains Mono', 'Fira Code', 'Consolas', monospace;
  font-size: 12.5px;
  line-height: 1.7;
  color: #a5f3fc;
  white-space: pre-wrap;
  word-break: break-all;
}

/* 分析内容 */
.aq-analysis-content {
  font-size: 14px;
  line-height: 1.8;
  color: #334155;
  padding: 2px 0;
}
.aq-bubble-dark .aq-analysis-content {
  color: #cbd5e1;
}

/* ===== 推荐问题 ===== */
.aq-recommend-section {
  margin: 0 18px 14px;
  padding-top: 14px;
  border-top: 1px solid rgba(0, 0, 0, 0.05);
}
.aq-bubble-dark .aq-recommend-section {
  border-color: rgba(255, 255, 255, 0.06);
}
.aq-recommend-label {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  font-weight: 600;
  color: #64748b;
  margin-bottom: 10px;
}
.aq-bubble-dark .aq-recommend-label {
  color: #94a3b8;
}
.aq-recommend-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.aq-recommend-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 7px 14px;
  border-radius: 20px;
  border: 1px solid rgba(99, 102, 241, 0.15);
  background: rgba(99, 102, 241, 0.04);
  color: #4f46e5;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.25s;
  line-height: 1.3;
}
.aq-recommend-chip:hover {
  background: rgba(99, 102, 241, 0.1);
  border-color: rgba(99, 102, 241, 0.3);
  box-shadow: 0 2px 8px rgba(99, 102, 241, 0.1);
  transform: translateY(-1px);
}
.aq-chip-arrow {
  opacity: 0;
  transition: all 0.2s;
  margin-left: -4px;
}
.aq-recommend-chip:hover .aq-chip-arrow {
  opacity: 1;
  margin-left: 0;
}
.aq-bubble-dark .aq-recommend-chip {
  border-color: rgba(129, 140, 248, 0.2);
  background: rgba(129, 140, 248, 0.06);
  color: #a5b4fc;
}
.aq-bubble-dark .aq-recommend-chip:hover {
  background: rgba(129, 140, 248, 0.12);
  border-color: rgba(129, 140, 248, 0.35);
}

/* ===== 操作栏 ===== */
.aq-action-bar {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 10px 18px 14px;
  border-top: 1px solid rgba(0, 0, 0, 0.04);
}
.aq-bubble-dark .aq-action-bar {
  border-color: rgba(255, 255, 255, 0.04);
}
.aq-action-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 5px 12px;
  border-radius: 8px;
  border: none;
  background: transparent;
  color: #94a3b8;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
}
.aq-action-btn:hover {
  background: rgba(0, 0, 0, 0.04);
  color: #475569;
}
.aq-bubble-dark .aq-action-btn:hover {
  background: rgba(255, 255, 255, 0.06);
  color: #e2e8f0;
}
.aq-action-active-green {
  color: #16a34a !important;
  background: rgba(34, 197, 94, 0.08) !important;
}
.aq-action-active-red {
  color: #dc2626 !important;
  background: rgba(239, 68, 68, 0.08) !important;
}
.aq-action-divider {
  width: 1px;
  height: 16px;
  background: rgba(0, 0, 0, 0.08);
  margin: 0 4px;
}
.aq-bubble-dark .aq-action-divider {
  background: rgba(255, 255, 255, 0.08);
}

/* 打字机光标 */
.aq-cursor {
  animation: aq-blink 0.8s infinite;
  font-weight: bold;
  color: #6366f1;
}
@keyframes aq-blink {
  0%, 50% { opacity: 1; }
  51%, 100% { opacity: 0; }
}
</style>
