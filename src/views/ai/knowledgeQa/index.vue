<template>
  <div class="qa-page" :class="{ 'qa-dark': isDark }">
    <!-- 顶部工具栏 -->
    <div class="qa-header">
      <div class="flex items-center gap-12px">
        <div class="qa-brand">
          <div class="qa-brand-icon">
            <Icon icon="ep:notebook" :size="14" />
          </div>
          <span class="qa-brand-text">AI 知识库</span>
        </div>
      </div>
      <div class="flex items-center gap-12px">
        <div class="qa-mode-switch" @click="toggleDark(!isDark)">
          <div class="qa-mode-track" :class="isDark ? 'qa-mode-dark' : 'qa-mode-light'">
            <div class="qa-mode-thumb">
              <Icon :icon="isDark ? 'ep:moon' : 'ep:sunny'" :size="12" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="qa-body">
      <!-- 左侧面板 -->
      <div class="qa-sidebar">
        <!-- 知识库选择 -->
        <KnowledgeSelector v-model="selectedKnowledgeIds" :is-dark="isDark" />
        <!-- 历史会话 -->
        <ConversationHistory
          ref="conversationHistoryRef"
          :active-id="activeConversationId"
          :knowledge-ids="selectedKnowledgeIds"
          :is-dark="isDark"
          @select="handleConversationSelect"
          @delete="handleConversationDelete"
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
        <!-- 顶栏：仅在有消息时显示 -->
        <div class="qa-topbar" v-if="activeConversation && messageList.length > 0">
          <div class="qa-topbar__left">
            <div class="qa-topbar__icon">
              <Icon icon="ep:chat-dot-square" :size="14" />
            </div>
            <div class="qa-topbar__title">
              {{ activeConversation.title }}
            </div>
          </div>
          <div class="qa-topbar__actions">
            <button class="qa-icon-btn" @click="handleGoTopMessage" :title="t('ai.knowledgeQa.goTop')">
              <Icon icon="ep:top" :size="15" />
            </button>
          </div>
        </div>

        <!-- 消息区域 -->
        <div class="qa-messages">
          <!-- 加载中 -->
          <MessageLoading v-if="activeMessageListLoading" />
          <!-- 空态 -->
          <QaEmpty
            v-if="!activeMessageListLoading && (selectedKnowledgeIds.length === 0 || !activeConversation || messageList.length === 0)"
            :has-knowledge="selectedKnowledgeIds.length > 0"
            :is-dark="isDark"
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
          <div class="qa-input-wrapper">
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
                <Icon icon="ep:promotion" :size="16" />
              </button>
              <button
                v-else
                class="qa-btn-stop"
                @click="stopStream()"
              >
                <Icon icon="ep:video-pause" :size="16" />
              </button>
            </div>
          </div>
          <div class="qa-disclaimer">
            {{ t('ai.knowledgeQa.disclaimer') }}
          </div>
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

/** AI 知识库 */
defineOptions({ name: 'AiKnowledgeQa' })

const { t } = useI18n()
const message = useMessage()

// ============== 暗色模式 ==============
const isDark = ref(localStorage.getItem('qa-dark-mode') === 'true')
const toggleDark = (val: boolean) => {
  isDark.value = val
  localStorage.setItem('qa-dark-mode', String(val))
}

// ============== 知识库选择 ==============
const selectedKnowledgeIds = ref<number[]>([])

// ============== 对话状态 ==============
const conversationHistoryRef = ref()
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

/** 会话被删除后重置状态 */
const handleConversationDelete = (deletedId: any) => {
  if (activeConversationId.value === deletedId || activeConversationId.value == deletedId) {
    activeConversationId.value = null
    activeConversation.value = null
    activeMessageList.value = []
  }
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
  // 刷新历史会话列表（流结束后更新标题等信息）
  if (conversationHistoryRef.value) {
    conversationHistoryRef.value.loadConversations()
  }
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

@keyframes pulse-stop {
  0%, 100% { box-shadow: 0 0 0 0 rgb(239 68 68 / 30%); }
  50% { box-shadow: 0 0 0 6px rgb(239 68 68 / 0%); }
}

/* ===== 全局容器 ===== */
.qa-page {
  height: calc(100vh - 120px);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: linear-gradient(135deg, #f8fafc 0%, #eef2f7 50%, #e8ecf4 100%);
  color: #1e293b;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgb(0 0 0 / 4%);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}
.qa-dark {
  background: linear-gradient(135deg, #0f172a 0%, #1a1e2e 50%, #111827 100%);
  color: #e2e8f0;
}

/* ===== 顶部栏 ===== */
.qa-header {
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  background: rgb(255 255 255 / 72%);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border-bottom: 1px solid rgb(0 0 0 / 6%);
  flex-shrink: 0;
  position: relative;
  z-index: 10;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}
.qa-dark .qa-header {
  background: rgb(15 23 42 / 80%);
  border-color: rgb(255 255 255 / 6%);
}

.qa-brand {
  display: flex;
  align-items: center;
  gap: 10px;
}
.qa-brand-icon {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  box-shadow: 0 2px 8px rgb(99 102 241 / 30%);
}
.qa-brand-text {
  font-size: 15px;
  font-weight: 700;
  letter-spacing: -0.3px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
.qa-dark .qa-brand-text {
  background: linear-gradient(135deg, #818cf8, #a78bfa);
  -webkit-background-clip: text;
  background-clip: text;
}

/* 暗色模式切换 */
.qa-mode-switch {
  cursor: pointer;
  padding: 2px;
}
.qa-mode-track {
  width: 44px;
  height: 24px;
  border-radius: 12px;
  position: relative;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.qa-mode-light {
  background: linear-gradient(135deg, #fbbf24, #f59e0b);
}
.qa-mode-dark {
  background: linear-gradient(135deg, #6366f1, #4f46e5);
}
.qa-mode-thumb {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #fff;
  position: absolute;
  top: 2px;
  left: 2px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 1px 4px rgb(0 0 0 / 15%);
}
.qa-mode-dark .qa-mode-thumb {
  left: 22px;
}

/* ===== Body ===== */
.qa-body {
  flex: 1;
  display: flex;
  overflow: hidden;
}

/* ===== 左侧面板 ===== */
.qa-sidebar {
  display: flex;
  width: 280px;
  min-width: 280px;
  overflow: hidden;
  background: rgb(255 255 255 / 60%);
  backdrop-filter: blur(16px) saturate(180%);
  -webkit-backdrop-filter: blur(16px) saturate(180%);
  border-right: 1px solid rgb(0 0 0 / 6%);
  flex-direction: column;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}
.qa-dark .qa-sidebar {
  background: rgb(15 23 42 / 60%);
  border-color: rgb(255 255 255 / 6%);
}

.qa-sidebar__footer {
  position: relative;
  padding: 12px 16px;

  &::before {
    position: absolute;
    top: 0;
    right: 16px;
    left: 16px;
    height: 1px;
    background: linear-gradient(90deg, transparent 0%, rgb(0 0 0 / 6%) 20%, rgb(0 0 0 / 6%) 80%, transparent 100%);
    content: '';
  }
}
.qa-dark .qa-sidebar__footer::before {
  background: linear-gradient(90deg, transparent 0%, rgb(255 255 255 / 6%) 20%, rgb(255 255 255 / 6%) 80%, transparent 100%);
}

.qa-btn-new {
  display: flex;
  width: 100%;
  height: 42px;
  font-size: 13px;
  font-weight: 600;
  color: #6366f1;
  cursor: pointer;
  background: rgb(99 102 241 / 6%);
  border: 1.5px dashed rgb(99 102 241 / 35%);
  border-radius: 10px;
  transition: all 0.25s;
  align-items: center;
  justify-content: center;

  &:hover:not(:disabled) {
    background: rgb(99 102 241 / 12%);
    border-color: #6366f1;
    box-shadow: 0 2px 12px rgb(99 102 241 / 15%);
    transform: translateY(-1px);
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.35;
  }
}
.qa-dark .qa-btn-new {
  color: #818cf8;
  border-color: rgb(129 140 248 / 30%);
  background: rgb(129 140 248 / 8%);

  &:hover:not(:disabled) {
    background: rgb(129 140 248 / 15%);
    border-color: #818cf8;
  }
}

/* ===== 右侧主区域 ===== */
.qa-main {
  position: relative;
  display: flex;
  overflow: hidden;
  flex: 1;
  flex-direction: column;
}

/* 顶栏 */
.qa-topbar {
  display: flex;
  height: 56px;
  padding: 0 24px;
  background: rgb(255 255 255 / 72%);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border-bottom: 1px solid rgb(0 0 0 / 6%);
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
  transition: all 0.3s;
}
.qa-dark .qa-topbar {
  background: rgb(15 23 42 / 60%);
  border-color: rgb(255 255 255 / 6%);
}

.qa-topbar__left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.qa-topbar__icon {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  box-shadow: 0 2px 6px rgb(99 102 241 / 25%);
}

.qa-topbar__title {
  font-size: 15px;
  font-weight: 600;
  color: #1e293b;
  letter-spacing: -0.2px;
}
.qa-dark .qa-topbar__title {
  color: #f1f5f9;
}

.qa-topbar__actions {
  display: flex;
  gap: 4px;
}

.qa-icon-btn {
  display: flex;
  width: 32px;
  height: 32px;
  color: #94a3b8;
  cursor: pointer;
  background: transparent;
  border: none;
  border-radius: 8px;
  transition: all 0.2s;
  align-items: center;
  justify-content: center;

  &:hover {
    color: #475569;
    background: rgb(0 0 0 / 4%);
  }

  &--danger:hover {
    color: #ef4444;
    background: rgb(239 68 68 / 8%);
  }
}
.qa-dark .qa-icon-btn:hover {
  color: #e2e8f0;
  background: rgb(255 255 255 / 6%);
}

/* 消息区域 */
.qa-messages {
  position: relative;
  overflow: hidden auto;
  flex: 1;

  &::-webkit-scrollbar {
    width: 6px;
  }
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  &::-webkit-scrollbar-thumb {
    background: rgb(0 0 0 / 8%);
    border-radius: 3px;
  }
}
.qa-dark .qa-messages::-webkit-scrollbar-thumb {
  background: rgb(255 255 255 / 8%);
}

/* ===== 底部输入区 ===== */
.qa-input-area {
  flex-shrink: 0;
  padding: 12px 20px 16px;
  background: rgb(255 255 255 / 50%);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  transition: all 0.3s;
}
.qa-dark .qa-input-area {
  background: rgb(15 23 42 / 50%);
}

.qa-input-wrapper {
  border-radius: 14px;
  background: #fff;
  border: 1.5px solid rgb(0 0 0 / 6%);
  box-shadow: 0 2px 16px rgb(0 0 0 / 4%);
  transition: all 0.3s;
  display: flex;
  flex-direction: column;

  &:focus-within {
    border-color: rgb(99 102 241 / 40%);
    box-shadow: 0 2px 16px rgb(0 0 0 / 4%), 0 0 0 3px rgb(99 102 241 / 10%);
  }
}
.qa-dark .qa-input-wrapper {
  background: rgb(30 41 59 / 80%);
  border-color: rgb(255 255 255 / 6%);
  box-shadow: 0 2px 16px rgb(0 0 0 / 15%);

  &:focus-within {
    border-color: rgb(99 102 241 / 40%);
    box-shadow: 0 2px 16px rgb(0 0 0 / 15%), 0 0 0 3px rgb(99 102 241 / 12%);
  }
}

.qa-textarea {
  max-height: 200px;
  min-height: 48px;
  padding: 16px 18px 10px;
  font-size: 14px;
  line-height: 1.6;
  color: #1e293b;
  background: transparent;
  border: none;
  outline: none;
  resize: none;
  width: 100%;
  box-sizing: border-box;

  &::placeholder {
    color: #94a3b8;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
}
.qa-dark .qa-textarea {
  color: #e2e8f0;
}

.qa-input-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 12px 10px 18px;
  flex-shrink: 0;
}

.qa-context-toggle {
  display: flex;
  padding: 5px 10px;
  cursor: pointer;
  border-radius: 8px;
  transition: all 0.2s;
  user-select: none;
  align-items: center;
  gap: 6px;

  &:hover { background: rgb(0 0 0 / 4%); }
}
.qa-dark .qa-context-toggle:hover {
  background: rgb(255 255 255 / 6%);
}

.qa-toggle-dot {
  width: 8px; height: 8px;
  background: #d0d5dd;
  border-radius: 50%;
  transition: all 0.25s;

  &--active {
    background: #6366f1;
    box-shadow: 0 0 0 3px rgb(99 102 241 / 20%);
  }
}

.qa-toggle-label {
  font-size: 12px;
  font-weight: 500;
  color: #64748b;
}
.qa-dark .qa-toggle-label {
  color: #94a3b8;
}

.qa-btn-send {
  display: flex;
  width: 38px; height: 38px;
  color: #fff;
  cursor: pointer;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  border: none;
  border-radius: 10px;
  transition: all 0.25s;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgb(99 102 241 / 30%);

  &:hover:not(:disabled) {
    box-shadow: 0 4px 14px rgb(99 102 241 / 40%);
    transform: translateY(-1px);
  }

  &:disabled {
    cursor: not-allowed;
    background: #e2e8f0;
    color: #94a3b8;
    box-shadow: none;
    transform: none;
  }
}
.qa-dark .qa-btn-send:disabled {
  background: #334155;
  color: #64748b;
}

.qa-btn-stop {
  display: flex;
  width: 38px; height: 38px;
  color: #fff;
  cursor: pointer;
  background: linear-gradient(135deg, #ef4444, #dc2626);
  border: none;
  border-radius: 10px;
  animation: pulse-stop 1.5s infinite;
  transition: all 0.2s;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgb(239 68 68 / 25%);

  &:hover { background: linear-gradient(135deg, #dc2626, #b91c1c); }
}

.qa-disclaimer {
  margin-top: 8px;
  font-size: 11px;
  color: #94a3b8;
  text-align: center;
}
.qa-dark .qa-disclaimer {
  color: #4b5563;
}
</style>
