<template>
  <div ref="messageContainer" class="h-100% overflow-y-auto px-20px py-16px">
    <div
      v-for="(item, index) in list"
      :key="index"
      class="mb-24px"
    >
      <!-- 用户问题 -->
      <div v-if="item.type === 'user'" class="qa-msg-user">
        <div class="qa-bubble-user">{{ item.content }}</div>
      </div>

      <!-- AI 回答 -->
      <div v-else class="qa-msg-ai">
        <div class="qa-bubble-ai">
          <MessageReasoning
            :reasoning-content="item.reasoningContent || ''"
            :content="item.content || ''"
          />
          <MarkdownView
            class="text-[var(--el-text-color-primary)] text-[0.95rem] leading-relaxed"
            :content="item.content"
          />
          <MessageKnowledge v-if="item.segments && item.segments.length > 0" :segments="item.segments" />
          <!-- 分割线 + 操作栏 -->
          <div class="qa-divider" ></div>
          <div class="qa-actions">
            <button
              class="qa-action-btn"
              :class="{ 'qa-action-active-up': item.feedback === 1 }"
              @click="onFeedback(item, 1)"
            >
              <Icon :icon="item.feedback === 1 ? 'ep:select' : 'ep:top'" class="text-13px" />
              <span>{{ item.feedback === 1 ? '已采纳' : '采纳' }}</span>
            </button>
            <button
              class="qa-action-btn"
              :class="{ 'qa-action-active-down': item.feedback === -1 }"
              @click="onFeedback(item, -1)"
            >
              <Icon :icon="item.feedback === -1 ? 'ep:circle-close' : 'ep:bottom'" class="text-13px" />
              <span>{{ item.feedback === -1 ? '待改进' : '改进' }}</span>
            </button>
            <div style="flex: 1" ></div>
            <el-button link size="small" class="qa-copy-btn" @click="copyContent(item.content)" title="复制">
              <Icon icon="ep:copy-document" class="text-13px" />
              <span>复制</span>
            </el-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { PropType } from 'vue'
import { formatDate } from '@/utils/formatTime'
import MarkdownView from '@/components/MarkdownView/index.vue'
import MessageKnowledge from '@/views/ai/chat/index/components/message/MessageKnowledge.vue'
import MessageReasoning from '@/views/ai/chat/index/components/message/MessageReasoning.vue'
import { useClipboard } from '@vueuse/core'
import { ChatMessageApi, ChatMessageVO } from '@/api/ai/chat/message'

defineOptions({ name: 'KnowledgeQaMessageList' })

const props = defineProps({
  list: {
    type: Array as PropType<ChatMessageVO[]>,
    required: true
  }
})

const { list } = toRefs(props)

const messageContainer = ref<HTMLElement>()
const message = useMessage()
const { copy } = useClipboard()

const copyContent = async (content: string) => {
  await copy(content)
  message.success('已复制')
}

const onFeedback = async (item: ChatMessageVO, feedback: number) => {
  const newFeedback = item.feedback === feedback ? 0 : feedback
  await ChatMessageApi.feedbackChatMessage(item.id, newFeedback)
  item.feedback = newFeedback === 0 ? undefined : newFeedback
}

const scrollToBottom = async () => {
  await nextTick()
  if (messageContainer.value) {
    messageContainer.value.scrollTop = messageContainer.value.scrollHeight
  }
}

defineExpose({ scrollToBottom })
</script>

<style scoped>
.qa-msg-user {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 4px;
}

.qa-bubble-user {
  max-width: 72%;
  padding: 10px 16px;
  font-size: 14px;
  line-height: 1.6;
  color: #fff;
  word-break: break-word;
  white-space: pre-wrap;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  border-radius: 16px 16px 4px;
  box-shadow: 0 2px 12px rgb(99 102 241 / 25%);
}

.qa-msg-ai {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
}

.qa-bubble-ai {
  max-width: 90%;
  padding: 12px 16px 10px;
  background: #fff;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 16px;
  box-shadow: 0 1px 4px rgb(0 0 0 / 4%);
}

.qa-divider {
  margin: 10px -16px 8px;
  border-top: 1px solid var(--el-border-color-lighter);
}

.qa-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

.qa-time {
  margin-right: 4px;
  font-size: 12px;
  color: #aaa;
}

.qa-action-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 14px;
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.2px;
  color: #64748b;
  cursor: pointer;
  background: rgb(0 0 0 / 2%);
  border: 1px solid rgb(0 0 0 / 6%);
  border-radius: 20px;
  outline: none;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.qa-action-btn:hover {
  color: #6366f1;
  background: rgb(99 102 241 / 6%);
  border-color: rgb(99 102 241 / 20%);
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgb(99 102 241 / 8%);
}

.qa-action-active-up {
  color: #6366f1 !important;
  background: linear-gradient(135deg, rgb(99 102 241 / 8%), rgb(139 92 246 / 6%)) !important;
  border-color: rgb(99 102 241 / 25%) !important;
  box-shadow: 0 1px 4px rgb(99 102 241 / 12%);
}

.qa-action-active-down {
  color: #94a3b8 !important;
  background: rgb(148 163 184 / 8%) !important;
  border-color: rgb(148 163 184 / 20%) !important;
}

.qa-copy-btn {
  font-size: 12px !important;
  color: #64748b !important;
  gap: 4px;
}

.qa-copy-btn:hover {
  color: #6366f1 !important;
}
</style>
