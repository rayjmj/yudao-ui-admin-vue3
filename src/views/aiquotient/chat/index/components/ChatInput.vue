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
    <div class="aq-disclaimer">AI 生成的内容可能存在误差，结果仅供参考</div>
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
<style lang="scss" scoped>
.aq-input-area {
  padding: 12px 20px 16px;
  transition: all 0.3s;
}

.aq-input-light {
  background: rgb(255 255 255 / 50%);
  backdrop-filter: blur(16px);

  .aq-input-wrapper {
    background: #fff;
    border: 1.5px solid rgb(0 0 0 / 6%);
    box-shadow: 0 2px 16px rgb(0 0 0 / 4%), 0 0 0 0 rgb(99 102 241 / 0%);

    &:focus-within {
      border-color: rgb(99 102 241 / 40%);
      box-shadow: 0 2px 16px rgb(0 0 0 / 4%), 0 0 0 3px rgb(99 102 241 / 10%);
    }
  }
}

.aq-input-dark {
  background: rgb(15 23 42 / 50%);
  backdrop-filter: blur(16px);

  .aq-input-wrapper {
    background: rgb(30 41 59 / 80%);
    border: 1.5px solid rgb(255 255 255 / 6%);
    box-shadow: 0 2px 16px rgb(0 0 0 / 15%);

    &:focus-within {
      border-color: rgb(99 102 241 / 40%);
      box-shadow: 0 2px 16px rgb(0 0 0 / 15%), 0 0 0 3px rgb(99 102 241 / 12%);
    }
  }

  .aq-input-field {
    :deep(.el-textarea__inner) {
      color: #e2e8f0 !important;
    }
  }

  .aq-input-hint {
    color: #4b5563;
  }

  .aq-disclaimer {
    color: #4b5563;
  }
}

.aq-input-wrapper {
  border-radius: 14px;
  transition: all 0.3s;
}

/* 输入框样式覆盖 */
.aq-input-field {
  :deep(.el-textarea__inner) {
    min-height: 48px !important;
    padding: 16px 18px 10px !important;
    overflow-y: auto !important;
    font-size: 14px !important;
    line-height: 1.6 !important;
    background: transparent !important;
    border: none !important;
    box-shadow: none !important;
    resize: none !important;
    scrollbar-width: none !important; /* Firefox */
    -ms-overflow-style: none !important; /* IE/Edge */

    &::-webkit-scrollbar {
      display: none; /* Chrome/Safari */
    }

    &::placeholder {
      color: #94a3b8;
    }
  }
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
  letter-spacing: 0.2px;
  color: #94a3b8;
}

/* 发送按钮 */
.aq-send-btn {
  display: flex;
  width: 38px;
  height: 38px;
  color: #fff;
  cursor: pointer;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  border: none;
  border-radius: 10px;
  box-shadow: 0 2px 8px rgb(99 102 241 / 30%);
  transition: all 0.25s;
  align-items: center;
  justify-content: center;

  &:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 4px 14px rgb(99 102 241 / 40%);
  }
}

.aq-send-disabled {
  cursor: not-allowed;
  opacity: 0.35;
  box-shadow: none;
}

/* 停止按钮 */
.aq-stop-btn {
  display: inline-flex;
  padding: 8px 16px;
  font-size: 13px;
  font-weight: 600;
  color: #fff;
  cursor: pointer;
  background: linear-gradient(135deg, #ef4444, #dc2626);
  border: none;
  border-radius: 10px;
  box-shadow: 0 2px 8px rgb(239 68 68 / 25%);
  transition: all 0.25s;
  align-items: center;
  gap: 6px;

  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 14px rgb(239 68 68 / 35%);
  }
}

/* 底部声明 */
.aq-disclaimer {
  margin-top: 8px;
  font-size: 11px;
  color: #94a3b8;
  text-align: center;
}
</style>
