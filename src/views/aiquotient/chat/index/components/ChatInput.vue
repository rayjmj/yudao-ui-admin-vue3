<template>
  <div class="aq-input-area" :class="isDark ? 'aq-input-dark' : 'aq-input-light'">
    <div class="aq-input-wrapper">
      <el-input
        ref="inputRef"
        v-model="inputText"
        type="textarea"
        :autosize="{ minRows: 1, maxRows: 5 }"
        :placeholder="disabled ? '请先选择或创建会话' : '输入你的问题，用自然语言探索数据...'"
        :disabled="disabled || loading"
        class="aq-input-field"
        @keydown="handleKeydown"
      />
      <div class="aq-input-actions">
        <span class="aq-input-hint">{{ disabled ? '' : 'Enter 发送 / Shift+Enter 换行' }}</span>
        <button
          v-if="!loading"
          class="aq-send-btn"
          :class="{ 'aq-send-disabled': !inputText.trim() || disabled }"
          :disabled="!inputText.trim() || disabled"
          @click="handleSend"
        >
          <Icon icon="ep:promotion" class="text-15px" />
        </button>
        <button v-else class="aq-stop-btn" @click="emit('stop')">
          <Icon icon="ep:video-pause" class="text-14px" />
          <span>停止</span>
        </button>
      </div>
    </div>
    <div class="aq-disclaimer">AI 基于 NL2SQL 技术生成查询并执行，结果仅供参考</div>
  </div>
</template>
<script lang="ts" setup>
defineOptions({ name: 'ChatInput' })

defineProps<{
  loading: boolean
  disabled: boolean
  isDark?: boolean
}>()

const emit = defineEmits<{
  (e: 'send', question: string): void
  (e: 'stop'): void
}>()

const inputText = ref('')
const inputRef = ref()

const handleSend = () => {
  const text = inputText.value.trim()
  if (!text) return
  emit('send', text)
  inputText.value = ''
}

const handleKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    handleSend()
  }
}
</script>
<style scoped>
.aq-input-area {
  padding: 12px 20px 16px;
  transition: all 0.3s;
}
.aq-input-light {
  background: rgba(255, 255, 255, 0.5);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
}
.aq-input-dark {
  background: rgba(15, 23, 42, 0.5);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
}

.aq-input-wrapper {
  border-radius: 14px;
  transition: all 0.3s;
}
.aq-input-light .aq-input-wrapper {
  background: #fff;
  border: 1.5px solid rgba(0, 0, 0, 0.06);
  box-shadow: 0 2px 16px rgba(0, 0, 0, 0.04), 0 0 0 0 rgba(99, 102, 241, 0);
}
.aq-input-light .aq-input-wrapper:focus-within {
  border-color: rgba(99, 102, 241, 0.4);
  box-shadow: 0 2px 16px rgba(0, 0, 0, 0.04), 0 0 0 3px rgba(99, 102, 241, 0.1);
}
.aq-input-dark .aq-input-wrapper {
  background: rgba(30, 41, 59, 0.8);
  border: 1.5px solid rgba(255, 255, 255, 0.06);
  box-shadow: 0 2px 16px rgba(0, 0, 0, 0.15);
}
.aq-input-dark .aq-input-wrapper:focus-within {
  border-color: rgba(99, 102, 241, 0.4);
  box-shadow: 0 2px 16px rgba(0, 0, 0, 0.15), 0 0 0 3px rgba(99, 102, 241, 0.12);
}

/* 输入框样式覆盖 */
.aq-input-field :deep(.el-textarea__inner) {
  border: none !important;
  box-shadow: none !important;
  padding: 16px 18px 10px !important;
  font-size: 14px !important;
  line-height: 1.6 !important;
  resize: none !important;
  background: transparent !important;
  overflow-y: hidden !important;
  min-height: 48px !important;
}
.aq-input-dark .aq-input-field :deep(.el-textarea__inner) {
  color: #e2e8f0 !important;
}
.aq-input-field :deep(.el-textarea__inner)::placeholder {
  color: #94a3b8;
}

/* 底部操作区 */
.aq-input-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 12px 10px 18px;
}
.aq-input-hint {
  font-size: 11px;
  color: #94a3b8;
  letter-spacing: 0.2px;
}
.aq-input-dark .aq-input-hint {
  color: #4b5563;
}

/* 发送按钮 */
.aq-send-btn {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  border: none;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: #fff;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.25s;
  box-shadow: 0 2px 8px rgba(99, 102, 241, 0.3);
}
.aq-send-btn:hover:not(:disabled) {
  box-shadow: 0 4px 14px rgba(99, 102, 241, 0.4);
  transform: translateY(-1px);
}
.aq-send-disabled {
  opacity: 0.35;
  cursor: not-allowed;
  box-shadow: none;
}

/* 停止按钮 */
.aq-stop-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border-radius: 10px;
  border: none;
  background: linear-gradient(135deg, #ef4444, #dc2626);
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.25s;
  box-shadow: 0 2px 8px rgba(239, 68, 68, 0.25);
}
.aq-stop-btn:hover {
  box-shadow: 0 4px 14px rgba(239, 68, 68, 0.35);
  transform: translateY(-1px);
}

/* 底部声明 */
.aq-disclaimer {
  margin-top: 8px;
  font-size: 11px;
  color: #94a3b8;
  text-align: center;
}
.aq-input-dark .aq-disclaimer {
  color: #4b5563;
}
</style>
