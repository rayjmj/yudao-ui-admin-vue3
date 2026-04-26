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

      <!-- 权限不足（友好提示） -->
      <div v-if="message.errorMsg === '__NO_PERMISSION__'" class="aq-noperm-block">
        <div class="aq-noperm-icon">🔒</div>
        <div class="aq-noperm-content">
          <div class="aq-noperm-title">暂无权限查询该内容</div>
          <div class="aq-noperm-desc">您当前使用的数据源不包含此类数据，如需查询请联系管理员开通相应权限。</div>
        </div>
      </div>

      <!-- 澄清选项 -->
      <div v-else-if="message.clarify" class="aq-clarify-block">
        <div class="aq-clarify-question">
          <Icon icon="ep:question-filled" class="text-14px mr-6px" />
          {{ message.clarify.question }}
        </div>
        <div class="aq-clarify-options">
          <button
            v-for="(opt, i) in message.clarify.options"
            :key="i"
            class="aq-clarify-option"
            @click="handleClarifyOption(opt)"
          >
            {{ opt }}
          </button>
        </div>
      </div>

      <!-- 普通错误信息 -->
      <div v-else-if="message.errorMsg" class="aq-error-block">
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
        <button class="aq-action-btn" :class="{ 'aq-action-active-up': message.feedback === 1 }" @click="handleFeedback(1)">
          <Icon :icon="message.feedback === 1 ? 'ep:select' : 'ep:top'" class="text-13px" />
          <span>{{ message.feedback === 1 ? '已采纳' : '采纳' }}</span>
        </button>
        <button class="aq-action-btn" :class="{ 'aq-action-active-down': message.feedback === -1 }" @click="handleFeedback(-1)">
          <Icon :icon="message.feedback === -1 ? 'ep:circle-close' : 'ep:bottom'" class="text-13px" />
          <span>{{ message.feedback === -1 ? '待改进' : '改进' }}</span>
        </button>
        <div class="aq-action-spacer"></div>
        <button class="aq-action-btn aq-action-export" @click="handleExport">
          <Icon icon="ep:download" class="text-13px" />
          <span>导出报告</span>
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
  !props.message.finished && !props.message.errorMsg && !props.message.clarify &&
  !props.message.chartConfig && !props.message.analysis && !props.message.predict
)

const handleFeedback = (value: number) => {
  if (props.message.recordId) {
    emit('feedback', props.message.recordId, value)
  }
}

/** 用户点击澄清选项，把选择追加到原问题后重新发问 */
const handleClarifyOption = (option: string) => {
  // 找到当前 AI 消息对应的用户问题（上一条消息）
  emit('askQuestion', option)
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
<style lang="scss" scoped>


@keyframes aq-fade-in {
  from {
    opacity: 0;
    transform: translateY(8px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes aq-think-bounce {
  0%,
  80%,
  100% {
    opacity: 0.3;
    transform: scale(0.8);
  }

  40% {
    opacity: 1;
    transform: scale(1.1);
  }
}

@keyframes aq-blink {
  0%, 50% { opacity: 1; }

  51%, 100% { opacity: 0; }
}

.aq-msg-row {
  display: flex;
  margin-bottom: 20px;
  animation: aq-fade-in 0.3s ease;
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
  color: #fff;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  border-radius: 16px 16px 4px;
  box-shadow: 0 2px 12px rgb(99 102 241 / 25%);
}

/* ===== AI 气泡 ===== */
.aq-msg-bubble-ai {
  width: 100%;
  max-width: 88%;
  padding: 0;
  overflow: hidden;
  border-radius: 16px;
  transition: all 0.3s;
}

/* 思考中状态：气泡自适应内容宽度 */
.aq-bubble-compact {
  width: fit-content;

  .aq-ai-header {
    padding: 10px 16px;
  }
}

.aq-bubble-light {
  background: #fff;
  border: 1px solid rgb(0 0 0 / 5%);
  box-shadow: 0 1px 8px rgb(0 0 0 / 4%), 0 0 1px rgb(0 0 0 / 6%);
}

/* AI 头部 */
.aq-ai-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 14px 18px 0;
}

.aq-ai-avatar {
  display: flex;
  width: 24px;
  height: 24px;
  color: #fff;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  border-radius: 7px;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.aq-ai-label {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: -0.2px;
  color: #6366f1;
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
  background: #6366f1;
  border-radius: 50%;
  animation: aq-think-bounce 1.2s ease-in-out infinite;

  &:nth-child(2) { animation-delay: 0.15s; }

  &:nth-child(3) { animation-delay: 0.3s; }
}

.aq-thinking-text {
  margin-left: 4px;
  font-size: 12px;
  color: #94a3b8;
}

/* 错误块 */
.aq-error-block {
  display: flex;
  padding: 12px 14px;
  margin: 12px 18px;
  font-size: 13px;
  line-height: 1.5;
  color: #dc2626;
  background: linear-gradient(135deg, rgb(239 68 68 / 8%), rgb(220 38 38 / 4%));
  border: 1px solid rgb(239 68 68 / 15%);
  border-radius: 10px;
  align-items: flex-start;
  gap: 8px;
}

/* 澄清选项块 */
.aq-clarify-block {
  padding: 14px 16px;
  margin: 12px 18px;
  background: linear-gradient(135deg, rgb(250 245 255 / 80%), rgb(245 240 255 / 60%));
  border: 1px solid rgb(139 92 246 / 20%);
  border-radius: 12px;
}
.aq-clarify-question {
  display: flex;
  align-items: center;
  font-size: 14px;
  font-weight: 500;
  color: #6d28d9;
  margin-bottom: 12px;
}
.aq-clarify-options {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.aq-clarify-option {
  padding: 6px 14px;
  font-size: 13px;
  color: #7c3aed;
  background: #fff;
  border: 1.5px solid rgb(139 92 246 / 40%);
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}
.aq-clarify-option:hover {
  background: #7c3aed;
  color: #fff;
  border-color: #7c3aed;
}

/* 权限不足友好提示块 */
.aq-noperm-block {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 14px 16px;
  margin: 12px 18px;
  background: linear-gradient(135deg, rgb(245 245 255 / 80%), rgb(235 235 255 / 60%));
  border: 1px solid rgb(99 102 241 / 20%);
  border-radius: 12px;
}
.aq-noperm-icon {
  font-size: 24px;
  flex-shrink: 0;
  line-height: 1;
}
.aq-noperm-title {
  font-size: 14px;
  font-weight: 600;
  color: #4338ca;
  margin-bottom: 4px;
}
.aq-noperm-desc {
  font-size: 13px;
  color: #6b7280;
  line-height: 1.6;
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
  padding: 3px 10px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: -0.2px;
  border-radius: 6px;
  align-items: center;
  gap: 5px;
}

.aq-tag-sql {
  color: #6366f1;
  background: rgb(99 102 241 / 8%);
}

.aq-tag-data {
  color: #16a34a;
  background: rgb(34 197 94 / 8%);
}

.aq-tag-chart {
  color: #d97706;
  background: rgb(245 158 11 / 8%);
}

.aq-tag-analysis {
  color: #2563eb;
  background: rgb(59 130 246 / 8%);
}

.aq-tag-predict {
  color: #9333ea;
  background: rgb(168 85 247 / 8%);
}

/* SQL 折叠切换按钮 */
.aq-sql-toggle {
  display: inline-flex;
  padding: 0;
  cursor: pointer;
  background: transparent;
  border: none;
  align-items: center;
  gap: 6px;
}

.aq-toggle-icon {
  color: #94a3b8;
  transition: transform 0.2s;
}

/* 复制按钮 */
.aq-copy-btn {
  display: inline-flex;
  padding: 3px 10px;
  font-size: 12px;
  color: #64748b;
  cursor: pointer;
  background: rgb(0 0 0 / 4%);
  border: none;
  border-radius: 6px;
  transition: all 0.2s;
  align-items: center;
  gap: 4px;

  &:hover {
    color: #6366f1;
    background: rgb(99 102 241 / 10%);
  }
}

/* SQL 代码块 */
.aq-code-block {
  overflow: hidden;
  background: #0f172a;
  border: 1px solid rgb(255 255 255 / 6%);
  border-radius: 10px;

  pre {
    padding: 14px 16px;
    margin: 0;
    overflow-x: auto;
  }

  code {
    font-family: 'JetBrains Mono', 'Fira Code', Consolas, monospace;
    font-size: 12.5px;
    line-height: 1.7;
    color: #a5f3fc;
    word-break: break-all;
    white-space: pre-wrap;
  }
}

/* 分析内容 */
.aq-analysis-content {
  padding: 2px 0;
  font-size: 14px;
  line-height: 1.8;
  color: #334155;
}

/* ===== 推荐问题 ===== */
.aq-recommend-section {
  padding-top: 14px;
  margin: 0 18px 14px;
  border-top: 1px solid rgb(0 0 0 / 5%);
}

.aq-recommend-label {
  display: flex;
  margin-bottom: 10px;
  font-size: 12px;
  font-weight: 600;
  color: #64748b;
  align-items: center;
  gap: 5px;
}

.aq-recommend-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.aq-recommend-chip {
  display: inline-flex;
  padding: 7px 14px;
  font-size: 13px;
  line-height: 1.3;
  color: #4f46e5;
  cursor: pointer;
  background: rgb(99 102 241 / 4%);
  border: 1px solid rgb(99 102 241 / 15%);
  border-radius: 20px;
  transition: all 0.25s;
  align-items: center;
  gap: 4px;

  &:hover {
    background: rgb(99 102 241 / 10%);
    border-color: rgb(99 102 241 / 30%);
    transform: translateY(-1px);
    box-shadow: 0 2px 8px rgb(99 102 241 / 10%);

    .aq-chip-arrow {
      margin-left: 0;
      opacity: 1;
    }
  }
}

.aq-chip-arrow {
  margin-left: -4px;
  opacity: 0;
  transition: all 0.2s;
}

/* ===== 操作栏 ===== */
.aq-action-bar {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 18px 14px;
  border-top: 1px solid rgb(0 0 0 / 4%);
}

.aq-action-btn {
  display: inline-flex;
  padding: 6px 14px;
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.2px;
  color: #64748b;
  cursor: pointer;
  background: rgb(0 0 0 / 2%);
  border: 1px solid rgb(0 0 0 / 6%);
  border-radius: 20px;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  align-items: center;
  gap: 5px;

  &:hover {
    color: #6366f1;
    background: rgb(99 102 241 / 6%);
    border-color: rgb(99 102 241 / 20%);
    transform: translateY(-1px);
    box-shadow: 0 2px 8px rgb(99 102 241 / 8%);
  }
}

.aq-action-active-up {
  color: #6366f1 !important;
  background: linear-gradient(135deg, rgb(99 102 241 / 8%), rgb(139 92 246 / 6%)) !important;
  border-color: rgb(99 102 241 / 25%) !important;
  box-shadow: 0 1px 4px rgb(99 102 241 / 12%);
}

.aq-action-active-down {
  color: #94a3b8 !important;
  background: rgb(148 163 184 / 8%) !important;
  border-color: rgb(148 163 184 / 20%) !important;
}

.aq-action-spacer {
  flex: 1;
}

.aq-action-export {
  color: #6366f1;
  border-color: rgb(99 102 241 / 12%);

  &:hover {
    color: #6366f1 !important;
    background: linear-gradient(135deg, rgb(99 102 241 / 10%), rgb(139 92 246 / 6%)) !important;
    border-color: rgb(99 102 241 / 30%) !important;
  }
}

/* 打字机光标 */
.aq-cursor {
  font-weight: bold;
  color: #6366f1;
  animation: aq-blink 0.8s infinite;
}

/* ===== 暗色主题覆盖（统一分组） ===== */
.aq-bubble-dark {
  background: rgb(30 41 59 / 60%);
  border: 1px solid rgb(255 255 255 / 6%);
  box-shadow: 0 1px 8px rgb(0 0 0 / 20%);

  .aq-ai-label {
    color: #a5b4fc;
  }

  .aq-error-block {
    color: #fca5a5;
    background: rgb(239 68 68 / 8%);
    border-color: rgb(239 68 68 / 20%);
  }

  .aq-noperm-block {
    background: rgb(99 102 241 / 8%);
    border-color: rgb(99 102 241 / 20%);
    .aq-noperm-title { color: #a5b4fc; }
    .aq-noperm-desc { color: #94a3b8; }
  }

  .aq-clarify-block {
    background: rgb(139 92 246 / 8%);
    border-color: rgb(139 92 246 / 20%);
    .aq-clarify-question { color: #c4b5fd; }
    .aq-clarify-option {
      background: rgb(139 92 246 / 10%);
      border-color: rgb(139 92 246 / 30%);
      color: #c4b5fd;
      &:hover { background: #7c3aed; color: #fff; border-color: #7c3aed; }
    }
  }

  .aq-tag-sql {
    color: #a5b4fc;
    background: rgb(129 140 248 / 12%);
  }

  .aq-tag-data {
    color: #86efac;
    background: rgb(34 197 94 / 12%);
  }

  .aq-tag-chart {
    color: #fcd34d;
    background: rgb(245 158 11 / 12%);
  }

  .aq-tag-analysis {
    color: #93c5fd;
    background: rgb(59 130 246 / 12%);
  }

  .aq-tag-predict {
    color: #c4b5fd;
    background: rgb(168 85 247 / 12%);
  }

  .aq-toggle-icon {
    color: #64748b;
  }

  .aq-copy-btn {
    color: #94a3b8;
    background: rgb(255 255 255 / 6%);

    &:hover {
      color: #a5b4fc;
      background: rgb(129 140 248 / 15%);
    }
  }

  .aq-analysis-content {
    color: #cbd5e1;
  }

  .aq-recommend-section {
    border-color: rgb(255 255 255 / 6%);
  }

  .aq-recommend-label {
    color: #94a3b8;
  }

  .aq-recommend-chip {
    color: #a5b4fc;
    background: rgb(129 140 248 / 6%);
    border-color: rgb(129 140 248 / 20%);

    &:hover {
      background: rgb(129 140 248 / 12%);
      border-color: rgb(129 140 248 / 35%);
    }
  }

  .aq-action-bar {
    border-color: rgb(255 255 255 / 4%);
  }

  .aq-action-btn {
    color: #94a3b8;
    background: rgb(255 255 255 / 3%);
    border-color: rgb(255 255 255 / 6%);

    &:hover {
      color: #a5b4fc;
      background: rgb(129 140 248 / 10%);
      border-color: rgb(129 140 248 / 25%);
      box-shadow: 0 2px 8px rgb(129 140 248 / 10%);
    }
  }

  .aq-action-active-up {
    color: #a5b4fc !important;
    background: rgb(129 140 248 / 12%) !important;
    border-color: rgb(129 140 248 / 30%) !important;
  }

  .aq-action-active-down {
    color: #64748b !important;
    background: rgb(100 116 139 / 12%) !important;
    border-color: rgb(100 116 139 / 25%) !important;
  }

  .aq-action-export {
    color: #a5b4fc;
    border-color: rgb(129 140 248 / 15%);

    &:hover {
      color: #a5b4fc !important;
      background: rgb(129 140 248 / 12%) !important;
      border-color: rgb(129 140 248 / 30%) !important;
    }
  }
}

/* ===== 消息行布局 ===== */
</style>
