<template>
  <div class="qa-page">
    <!-- 左侧面板 -->
    <div class="qa-sidebar">
      <!-- 知识库选择 -->
      <KnowledgeSelector v-model="selectedKnowledgeIds" />
      <!-- 历史会话 -->
      <ConversationHistory
        :active-id="activeConversationId"
        :knowledge-ids="selectedKnowledgeIds"
        @select="handleConversationSelect"
      />
      <!-- 新建会话 -->
      <div class="qa-sidebar__footer">
        <button
          class="qa-btn-new"
          :disabled="selectedKnowledgeIds.length === 0"
          @click="handleNewConversation"
        >
          <Icon icon="ep:plus" class="mr-6px" :size="14" />
          {{ t('ai.knowledgeQa.newConversation') }}
        </button>
      </div>
    </div>

    <!-- 右侧主区域 -->
    <div class="qa-main">
      <!-- 顶栏：仅在有消息时显示，避免空态下出现横幅造成布局跳动 -->
      <div class="qa-topbar" v-if="activeConversation && messageList.length > 0">
        <div class="qa-topbar__title">
          {{ activeConversation.title }}
        </div>
        <div class="qa-topbar__actions">
          <button class="qa-icon-btn" @click="handleGoTopMessage" :title="t('ai.knowledgeQa.goTop')">
            <Icon icon="ep:top" :size="16" />
          </button>
          <button class="qa-icon-btn" @click="handlerMessageClear" :title="t('ai.knowledgeQa.clearMessages')">
            <Icon icon="heroicons-outline:trash" :size="16" />
          </button>
        </div>
      </div>

      <!-- 消息区域 -->
      <div class="qa-messages">
        <!-- 加载中 -->
        <MessageLoading v-if="activeMessageListLoading" />
        <!-- 空态 -->
        <QaEmpty
          v-if="!activeMessageListLoading && (selectedKnowledgeIds.length === 0 || (messageList.length === 0 && activeConversation))"
          :has-knowledge="selectedKnowledgeIds.length > 0"
          @on-prompt="doSendMessage"
        />
        <!-- 消息列表 -->
        <MessageList
          v-if="!activeMessageListLoading && messageList.length > 0 && activeConversation"
          ref="messageRef"
          :conversation="activeConversation"
          :list="messageList"
          @on-delete-success="handleMessageDelete"
          @on-edit="handleMessageEdit"
          @on-refresh="handleMessageRefresh"
        />
      </div>

      <!-- 底部输入区 -->
      <div class="qa-input-area">
        <div class="qa-input-box" :class="{ 'qa-input-box--disabled': selectedKnowledgeIds.length === 0 }">
          <textarea
            ref="textareaRef"
            class="qa-textarea"
            v-model="prompt"
            @keydown="handleSendByKeydown"
            @compositionstart="onCompositionstart"
            @compositionend="onCompositionend"
            :placeholder="selectedKnowledgeIds.length === 0 ? t('ai.knowledgeQa.placeholderDisabled') : t('ai.knowledgeQa.placeholderActive')"
            :disabled="selectedKnowledgeIds.length === 0"
            rows="1"
            @input="autoResize"
          ></textarea>
          <div class="qa-input-actions">
            <div class="qa-context-toggle" @click="enableContext = !enableContext">
              <div class="qa-toggle-dot" :class="{ 'qa-toggle-dot--active': enableContext }"></div>
              <span class="qa-toggle-label">{{ t('ai.knowledgeQa.contextToggle') }}</span>
            </div>
            <button
              v-if="!conversationInProgress"
              class="qa-btn-send"
              :disabled="selectedKnowledgeIds.length === 0 || !prompt?.trim()"
              @click="handleSendByButton"
            >
              <Icon icon="ep:promotion" :size="18" />
            </button>
            <button
              v-else
              class="qa-btn-stop"
              @click="stopStream()"
            >
              <Icon icon="ep:video-pause" :size="18" />
            </button>
          </div>
        </div>
        <div class="qa-input-hint">
          {{ t('ai.knowledgeQa.disclaimer') }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ChatMessageApi, ChatMessageVO } from '@/api/ai/chat/message'
import { ChatConversationApi, ChatConversationVO } from '@/api/ai/chat/conversation'
import MessageList from '@/views/ai/chat/index/components/message/MessageList.vue'
import MessageLoading from '@/views/ai/chat/index/components/message/MessageLoading.vue'
import KnowledgeSelector from './components/KnowledgeSelector.vue'
import ConversationHistory from './components/ConversationHistory.vue'
import QaEmpty from './components/QaEmpty.vue'

/** AI 知识问答 */
defineOptions({ name: 'AiKnowledgeQa' })

const { t } = useI18n()
const message = useMessage()

// ============== 知识库选择 ==============
const selectedKnowledgeIds = ref<number[]>([])

// ============== 对话状态 ==============
const activeConversationId = ref<any>(null)
const activeConversation = ref<ChatConversationVO | null>(null)
const conversationInProgress = ref(false)

// ============== 消息列表 ==============
const messageRef = ref()
const textareaRef = ref<HTMLTextAreaElement>()
const activeMessageList = ref<ChatMessageVO[]>([])
const activeMessageListLoading = ref<boolean>(false)

// ============== 打字机效果 ==============
const textSpeed = ref<number>(50)
const textRoleRunning = ref<boolean>(false)
const receiveMessageFullText = ref('')
const receiveMessageDisplayedText = ref('')

// ============== 输入框 ==============
const isComposing = ref(false)
const conversationInAbortController = ref<any>()
const prompt = ref<string>('')
const enableContext = ref<boolean>(true)

// ============== 知识库问答系统提示词 ==============
const KNOWLEDGE_QA_SYSTEM_PROMPT =
  '你是一个专业的知识库问答助手。请基于提供的参考资料回答用户问题。\n如果参考资料中没有相关信息，请如实告知用户，不要编造答案。\n回答时请标注信息来源。'

// ============== Textarea 自适应高度 ==============
const autoResize = () => {
  const el = textareaRef.value
  if (!el) return
  el.style.height = 'auto'
  el.style.height = Math.min(el.scrollHeight, 200) + 'px'
}

// ============== 消息列表计算属性 ==============
const messageList = computed(() => {
  return activeMessageList.value.length > 0 ? activeMessageList.value : []
})

// ============== 知识库变更监听 ==============
let lastKnowledgeIdsStr = ''
watch(
  selectedKnowledgeIds,
  async (newIds) => {
    const newStr = JSON.stringify([...newIds].sort())
    if (newStr === lastKnowledgeIdsStr) return
    lastKnowledgeIdsStr = newStr
    if (newIds.length === 0) {
      activeConversationId.value = null
      activeConversation.value = null
      activeMessageList.value = []
      return
    }
    await createConversation(newIds)
  },
  { deep: true }
)

const createConversation = async (knowledgeIds: number[]) => {
  try {
    const id = await ChatConversationApi.createChatConversationMy({
      knowledgeIds,
      systemMessage: KNOWLEDGE_QA_SYSTEM_PROMPT
    } as any)
    activeConversationId.value = id
    await getConversation(id)
    activeMessageList.value = []
  } catch (e) {
    console.error('Failed to create conversation', e)
  }
}

const getConversation = async (id: any) => {
  const data = await ChatConversationApi.getChatConversationMy(id)
  activeConversation.value = data
}

const getMessageList = async () => {
  if (!activeConversationId.value) {
    activeMessageList.value = []
    activeMessageListLoading.value = false
    return
  }
  try {
    activeMessageList.value = await ChatMessageApi.getChatMessageListByConversationId(
      activeConversationId.value
    )
  } finally {
    activeMessageListLoading.value = false
  }
}

// ============== 会话操作 ==============
const handleNewConversation = async () => {
  if (selectedKnowledgeIds.value.length === 0) return
  await createConversation(selectedKnowledgeIds.value)
}

const handleConversationSelect = async (conversationId: any) => {
  activeConversationId.value = conversationId
  activeMessageListLoading.value = true
  await getConversation(conversationId)
  if (activeConversation.value?.knowledgeIds) {
    lastKnowledgeIdsStr = JSON.stringify([...activeConversation.value.knowledgeIds].sort())
    selectedKnowledgeIds.value = [...activeConversation.value.knowledgeIds]
  }
  await getMessageList()
}

const handlerMessageClear = async () => {
  if (!activeConversationId.value) return
  try {
    await message.confirm(t('ai.knowledgeQa.clearConfirm'))
    await ChatMessageApi.deleteByConversationId(activeConversationId.value)
    activeMessageList.value = []
  } catch {}
}

const handleMessageDelete = async () => {
  await getMessageList()
}

const handleGoTopMessage = () => {
  if (messageRef.value) messageRef.value.handlerGoTop()
}

// ============== 消息发送 ==============
const handleSendByButton = () => {
  if (isComposing.value) return
  doSendMessage(prompt.value || '')
}

const handleSendByKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Enter' && !event.shiftKey && !isComposing.value) {
    event.preventDefault()
    doSendMessage(prompt.value || '')
  }
}

const onCompositionstart = () => { isComposing.value = true }
const onCompositionend = () => { setTimeout(() => { isComposing.value = false }, 200) }

const doSendMessage = async (content: string) => {
  if (content.trim().length < 1) {
    message.error(t('ai.chat.sendEmptyError'))
    return
  }
  if (!activeConversationId.value && selectedKnowledgeIds.value.length > 0) {
    await createConversation(selectedKnowledgeIds.value)
  }
  if (!activeConversationId.value) {
    message.error(t('ai.chat.noConversationError'))
    return
  }
  prompt.value = ''
  // 重置 textarea 高度
  if (textareaRef.value) textareaRef.value.style.height = 'auto'

  await doSendMessageStream({
    conversationId: activeConversationId.value,
    content: content
  } as ChatMessageVO)
}

const doSendMessageStream = async (userMessage: ChatMessageVO) => {
  conversationInAbortController.value = new AbortController()
  conversationInProgress.value = true
  receiveMessageFullText.value = ''

  try {
    activeMessageList.value.push({
      id: -1, conversationId: activeConversationId.value,
      type: 'user', content: userMessage.content, createTime: new Date()
    } as ChatMessageVO)
    activeMessageList.value.push({
      id: -2, conversationId: activeConversationId.value,
      type: 'assistant', content: t('ai.chat.thinking'), reasoningContent: '', createTime: new Date()
    } as ChatMessageVO)
    await nextTick()
    await scrollToBottom()
    textRoll()

    let isFirstChunk = true
    await ChatMessageApi.sendChatMessageStream(
      userMessage.conversationId, userMessage.content,
      conversationInAbortController.value, enableContext.value, false,
      async (res) => {
        const { code, data, msg } = JSON.parse(res.data)
        if (code !== 0) {
          message.alert(t('ai.chat.exceptionWithMsg', { msg }))
          if (receiveMessageFullText.value === '') activeMessageList.value.pop()
          return
        }
        if (data.receive.content === '' && !data.receive.reasoningContent) return
        if (isFirstChunk) {
          isFirstChunk = false
          activeMessageList.value.pop()
          activeMessageList.value.pop()
          activeMessageList.value.push(data.send)
          activeMessageList.value.push(data.receive)
        }
        if (data.receive.reasoningContent) {
          const last = activeMessageList.value[activeMessageList.value.length - 1]
          last.reasoningContent = last.reasoningContent + data.receive.reasoningContent
        }
        if (data.receive.content !== '') {
          receiveMessageFullText.value += data.receive.content
        }
        await scrollToBottom()
      },
      (error: any) => { message.alert(t('ai.chat.exception')); stopStream(); throw error },
      () => { stopStream() }
    )
  } catch {}
}

const stopStream = async () => {
  if (conversationInAbortController.value) conversationInAbortController.value.abort()
  conversationInProgress.value = false
}

const handleMessageEdit = (msg: ChatMessageVO) => { prompt.value = msg.content }
const handleMessageRefresh = (msg: ChatMessageVO) => { doSendMessage(msg.content) }

// ============== 滚动 & 打字机 ==============
const scrollToBottom = async (isIgnore?: boolean) => {
  await nextTick()
  if (messageRef.value) messageRef.value.scrollToBottom(isIgnore)
}

const textRoll = async () => {
  let index = 0
  try {
    if (textRoleRunning.value) return
    textRoleRunning.value = true
    receiveMessageDisplayedText.value = ''
    const task = async () => {
      const diff = (receiveMessageFullText.value.length - receiveMessageDisplayedText.value.length) / 10
      if (diff > 5) textSpeed.value = 10
      else if (diff > 2) textSpeed.value = 30
      else if (diff > 1.5) textSpeed.value = 50
      else textSpeed.value = 100
      if (!conversationInProgress.value) textSpeed.value = 10

      if (index < receiveMessageFullText.value.length) {
        receiveMessageDisplayedText.value += receiveMessageFullText.value[index]
        index++
        const last = activeMessageList.value[activeMessageList.value.length - 1]
        last.content = receiveMessageDisplayedText.value
        await scrollToBottom()
        timer = setTimeout(task, textSpeed.value)
      } else {
        if (!conversationInProgress.value) { textRoleRunning.value = false; clearTimeout(timer) }
        else { timer = setTimeout(task, textSpeed.value) }
      }
    }
    let timer = setTimeout(task, textSpeed.value)
  } catch {}
}

onMounted(async () => {})
</script>

<style lang="scss" scoped>
.qa-page {
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  display: flex;
  background: #f7f8fa;
  overflow: hidden;
}

/* ===== 左侧面板 ===== */
.qa-sidebar {
  width: 280px;
  min-width: 280px;
  display: flex;
  flex-direction: column;
  background: #ffffff;
  border-right: 1px solid #eef0f4;
  overflow: hidden;
}
.qa-sidebar__footer {
  padding: 12px 16px;
  position: relative;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 16px;
    right: 16px;
    height: 1px;
    background: linear-gradient(90deg, transparent 0%, #e4e7ec 20%, #e4e7ec 80%, transparent 100%);
  }
}
.qa-btn-new {
  width: 100%;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px dashed #d0d5dd;
  border-radius: 10px;
  background: transparent;
  color: #344054;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  &:hover:not(:disabled) {
    border-color: #6366f1;
    color: #6366f1;
    background: #f0f0ff;
  }
  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
}

/* ===== 右侧主区域 ===== */
.qa-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  position: relative;
}

/* 顶栏 */
.qa-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 56px;
  padding: 0 24px;
  border-bottom: 1px solid #eef0f4;
  background: rgba(255,255,255,0.8);
  backdrop-filter: blur(12px);
  flex-shrink: 0;
}
.qa-topbar__title {
  font-size: 15px;
  font-weight: 600;
  color: #1d2939;
}
.qa-topbar__actions {
  display: flex;
  gap: 4px;
}
.qa-icon-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: #98a2b3;
  cursor: pointer;
  transition: all 0.15s;
  &:hover {
    background: #f2f4f7;
    color: #667085;
  }
}

/* 消息区域 */
.qa-messages {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  position: relative;
}

/* ===== 底部输入区 ===== */
.qa-input-area {
  flex-shrink: 0;
  padding: 0 24px 16px;
}
.qa-input-box {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  background: #ffffff;
  border: 1px solid #e4e7ec;
  border-radius: 16px;
  padding: 10px 12px 10px 18px;
  box-shadow: 0 1px 3px rgba(16,24,40,0.06), 0 1px 2px rgba(16,24,40,0.04);
  transition: all 0.2s;
  &:focus-within {
    border-color: #6366f1;
    box-shadow: 0 0 0 3px rgba(99,102,241,0.12), 0 1px 3px rgba(16,24,40,0.06);
  }
  &--disabled {
    background: #f9fafb;
    opacity: 0.7;
  }
}
.qa-textarea {
  flex: 1;
  border: none;
  outline: none;
  resize: none;
  font-size: 14px;
  line-height: 1.6;
  color: #1d2939;
  background: transparent;
  max-height: 200px;
  min-height: 24px;
  &::placeholder {
    color: #98a2b3;
  }
  &:disabled {
    cursor: not-allowed;
  }
}
.qa-input-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}
.qa-context-toggle {
  display: flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;
  user-select: none;
  padding: 4px 8px;
  border-radius: 6px;
  transition: background 0.15s;
  &:hover { background: #f2f4f7; }
}
.qa-toggle-dot {
  width: 8px; height: 8px;
  border-radius: 50%;
  background: #d0d5dd;
  transition: all 0.2s;
  &--active {
    background: #6366f1;
    box-shadow: 0 0 0 3px rgba(99,102,241,0.2);
  }
}
.qa-toggle-label {
  font-size: 12px;
  color: #667085;
}
.qa-btn-send {
  width: 36px; height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 10px;
  background: #6366f1;
  color: #fff;
  cursor: pointer;
  transition: all 0.15s;
  &:hover:not(:disabled) {
    background: #4f46e5;
    transform: scale(1.05);
  }
  &:disabled {
    background: #e4e7ec;
    color: #98a2b3;
    cursor: not-allowed;
    transform: none;
  }
}
.qa-btn-stop {
  width: 36px; height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 10px;
  background: #ef4444;
  color: #fff;
  cursor: pointer;
  transition: all 0.15s;
  animation: pulse-stop 1.5s infinite;
  &:hover { background: #dc2626; }
}
@keyframes pulse-stop {
  0%, 100% { box-shadow: 0 0 0 0 rgba(239,68,68,0.3); }
  50% { box-shadow: 0 0 0 6px rgba(239,68,68,0); }
}
.qa-input-hint {
  text-align: center;
  font-size: 11px;
  color: #98a2b3;
  margin-top: 8px;
}
</style>
