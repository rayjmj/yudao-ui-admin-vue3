<template>
  <div class="aq-chat-container" :class="{ 'aq-dark': isDark }">
    <!-- 顶部工具栏 -->
    <div class="aq-chat-header">
      <div class="flex items-center gap-12px">
        <el-button v-if="isMobile" link @click="sidebarVisible = !sidebarVisible" class="aq-menu-btn">
          <Icon icon="ep:menu" class="text-18px" />
        </el-button>
        <div class="aq-brand">
          <div class="aq-brand-icon">
            <Icon icon="ep:data-analysis" class="text-16px" />
          </div>
          <span class="aq-brand-text">AiQuotient</span>
        </div>
      </div>
      <div class="flex items-center gap-12px">
        <div class="aq-mode-switch" @click="toggleDark(!isDark)">
          <div class="aq-mode-track" :class="isDark ? 'aq-mode-dark' : 'aq-mode-light'">
            <div class="aq-mode-thumb">
              <Icon :icon="isDark ? 'ep:moon' : 'ep:sunny'" class="text-12px" />
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="aq-chat-body">
      <!-- 左侧：会话列表（移动端覆盖层） -->
      <div v-if="sidebarVisible" class="aq-sidebar-wrapper" :class="{ 'aq-sidebar-overlay': isMobile }"
           @click.self="sidebarVisible = false">
        <ChatSidebar
          :chat-list="chatList"
          :current-chat-id="currentChatId"
          :is-dark="isDark"
          @select="(id: number) => { handleSelectChat(id); if (isMobile) sidebarVisible = false }"
          @create="handleCreateChat"
          @delete="handleDeleteChat"
          @rename="handleRenameChat"
          @pin="handlePinChat"
        />
      </div>
      <!-- 右侧：聊天区域 -->
      <div class="aq-chat-main">
        <!-- 消息列表 -->
        <div ref="messageContainerRef" class="aq-messages">
          <div v-if="!currentChatId" class="h-full flex items-center justify-center">
            <div class="aq-empty-state">
              <div class="aq-empty-icon">
                <Icon icon="ep:chat-dot-square" :size="36" class="aq-empty-svg" />
              </div>
              <h3 class="aq-empty-title">开始智能问数</h3>
              <p class="aq-empty-desc">选择一个会话或创建新会话，用自然语言探索你的数据</p>
              <el-button type="primary" class="aq-empty-btn" @click="handleCreateChat">
                <Icon icon="ep:plus" class="mr-6px" /> 新建会话
              </el-button>
            </div>
          </div>
          <template v-else>
            <div v-if="recordLoading" class="flex justify-center py-40px">
              <div class="aq-loading-dots">
                <span></span><span></span><span></span>
              </div>
            </div>
            <template v-else>
              <ChatMessage
                v-for="(msg, idx) in messageList"
                :key="idx"
                :message="msg"
                :is-dark="isDark"
                :is-new="idx >= historyCount"
                @feedback="handleFeedback"
                @export="handleExport"
                @ask-question="handleAskQuestion"
              />
              <div v-if="messageList.length === 0" class="h-full flex items-center justify-center">
                <div class="aq-empty-state">
                  <div class="aq-empty-icon aq-empty-icon-sm">
                    <Icon icon="ep:promotion" :size="28" class="aq-empty-svg" />
                  </div>
                  <p class="aq-empty-desc">发送一条消息开始对话</p>
                </div>
              </div>
            </template>
          </template>
        </div>
        <!-- 输入区域 -->
        <ChatInput
          :loading="sending"
          :disabled="!currentChatId"
          :is-dark="isDark"
          @send="handleSend"
          @stop="handleStop"
        />
      </div>
    </div>
  </div>
</template>
<script lang="ts" setup>
import { AqChatApi, AqChatVO, AqChatRecordVO } from '@/api/aiquotient/chat'
import ChatSidebar from './components/ChatSidebar.vue'
import ChatMessage from './components/ChatMessage.vue'
import ChatInput from './components/ChatInput.vue'

defineOptions({ name: 'AqChat' })

const message = useMessage()

// ===== 暗色模式 =====
const isDark = ref(localStorage.getItem('aq-dark-mode') === 'true')
const toggleDark = (val: boolean) => {
  isDark.value = val
  localStorage.setItem('aq-dark-mode', String(val))
}

// ===== 响应式 =====
const isMobile = ref(false)
const sidebarVisible = ref(true)
const checkMobile = () => {
  isMobile.value = window.innerWidth < 768
  sidebarVisible.value = !isMobile.value
}

// ===== 聊天状态 =====
const chatList = ref<AqChatVO[]>([])
const currentChatId = ref<number | undefined>(undefined)
const messageList = ref<any[]>([])
const sending = ref(false)
const recordLoading = ref(false)
const abortController = ref<AbortController | null>(null)
const messageContainerRef = ref<HTMLElement>()
const historyCount = ref(0) // 区分历史/新消息，打字机效果用

/** 加载会话列表 */
const loadChatList = async () => {
  try {
    chatList.value = await AqChatApi.getChatList()
  } catch {}
}

/** 选择会话 */
const handleSelectChat = async (chatId: number) => {
  currentChatId.value = chatId
  await loadRecords(chatId)
}

/** 加载聊天记录 */
const loadRecords = async (chatId: number) => {
  recordLoading.value = true
  messageList.value = []
  try {
    const records: AqChatRecordVO[] = await AqChatApi.getChatRecordList(chatId)
    records.forEach((r) => {
      messageList.value.push({ role: 'user', content: r.question })
      messageList.value.push({
        role: 'assistant',
        sql: r.sqlText || '',
        sqlData: r.sqlData || '',
        chartConfig: r.chartConfig || '',
        analysis: r.analysis || '',
        predict: r.predict || '',
        errorMsg: r.errorMsg || '',
        finished: r.finished,
        recommendedQuestions: r.recommendedQuestions || '',
        recordId: r.id
      })
    })
    historyCount.value = messageList.value.length
    scrollToBottom()
  } finally {
    recordLoading.value = false
  }
}

/** 创建新会话 */
const handleCreateChat = async () => {
  try {
    const chatId = await AqChatApi.createChat({})
    await loadChatList()
    currentChatId.value = chatId
    messageList.value = []
    historyCount.value = 0
  } catch {}
}

/** 删除会话 */
const handleDeleteChat = async (chatId: number) => {
  try {
    await message.delConfirm()
    await AqChatApi.deleteChat(chatId)
    if (currentChatId.value === chatId) {
      currentChatId.value = undefined
      messageList.value = []
    }
    await loadChatList()
    message.success('删除成功')
  } catch {}
}

/** 重命名会话 */
const handleRenameChat = async (chatId: number, title: string) => {
  try {
    await AqChatApi.renameChat({ id: chatId, title })
    await loadChatList()
    message.success('重命名成功')
  } catch {}
}

/** 置顶/取消置顶会话 */
const handlePinChat = async (chatId: number, pinned: boolean) => {
  try {
    await AqChatApi.pinChat({ id: chatId, pinned })
    await loadChatList()
    message.success(pinned ? '已置顶' : '已取消置顶')
  } catch {}
}

/** 推荐问题点击 */
const handleAskQuestion = (question: string) => {
  handleSend(question)
}

/** 发送消息（SSE 流式） */
const handleSend = async (question: string) => {
  if (!currentChatId.value) return

  messageList.value.push({ role: 'user', content: question })

  const aiMsg = reactive({
    role: 'assistant',
    sql: '',
    sqlData: '',
    chartConfig: '',
    analysis: '',
    predict: '',
    errorMsg: '',
    finished: false,
    recommendedQuestions: '',
    recordId: undefined as number | undefined
  })
  messageList.value.push(aiMsg)
  scrollToBottom()

  sending.value = true
  abortController.value = new AbortController()

  try {
    await AqChatApi.streamQuestion(
      currentChatId.value,
      question,
      abortController.value,
      (event: any) => {
        try {
          const data = JSON.parse(event.data)
          if (data.code !== 0) {
            aiMsg.errorMsg = data.msg || '请求失败'
            aiMsg.finished = true
            sending.value = false
            return
          }
          switch (event.event) {
            case 'sql':
              aiMsg.sql = data.data
              break
            case 'sql-data':
              aiMsg.sqlData = typeof data.data === 'string' ? data.data : JSON.stringify(data.data)
              break
            case 'chart-result':
              // ChartConfigResult 对象，ECharts 配置在 rawJson 字段中
              if (typeof data.data === 'object' && data.data?.rawJson) {
                aiMsg.chartConfig = data.data.rawJson
              } else if (typeof data.data === 'string') {
                aiMsg.chartConfig = data.data
              }
              break
            case 'chart':
              // 直接是 ECharts option JSON 字符串
              if (data.data && !aiMsg.chartConfig) {
                aiMsg.chartConfig = typeof data.data === 'string' ? data.data : JSON.stringify(data.data)
              }
              break
            case 'brief':
            case 'analysis':
              aiMsg.analysis = data.data
              break
            case 'predict':
              aiMsg.predict = data.data
              break
            case 'guess':
              aiMsg.recommendedQuestions = typeof data.data === 'string' ? data.data : JSON.stringify(data.data)
              break
            case 'finish':
              aiMsg.finished = true
              sending.value = false
              loadChatList()
              break
            case 'id':
              aiMsg.recordId = data.data
              break
            case 'error':
              aiMsg.errorMsg = data.data || data.msg || '未知错误'
              aiMsg.finished = true
              sending.value = false
              break
          }
          scrollToBottom()
        } catch {}
      },
      (err: any) => {
        aiMsg.errorMsg = '连接异常'
        aiMsg.finished = true
        sending.value = false
      },
      () => {
        aiMsg.finished = true
        sending.value = false
      }
    )
  } catch (e: any) {
    if (e.name !== 'AbortError') {
      aiMsg.errorMsg = '请求失败'
      aiMsg.finished = true
    }
    sending.value = false
  }
}

/** 停止生成 */
const handleStop = () => {
  abortController.value?.abort()
  sending.value = false
}

/** 反馈 */
const handleFeedback = async (recordId: number, feedback: number) => {
  try {
    await AqChatApi.feedbackRecord(recordId, feedback)
    message.success(feedback === 1 ? '感谢反馈' : '感谢反馈，我们会改进')
    // 更新本地状态
    const msg = messageList.value.find((m: any) => m.recordId === recordId)
    if (msg) msg.feedback = feedback
  } catch {}
}

/** 导出数据 */
const handleExport = async (recordId: number) => {
  try {
    const data = await AqChatApi.exportRecordData(recordId)
    // 下载为 JSON
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `aq-record-${recordId}.json`
    a.click()
    URL.revokeObjectURL(url)
    message.success('导出成功')
  } catch {}
}

/** 滚动到底部 */
const scrollToBottom = () => {
  nextTick(() => {
    if (messageContainerRef.value) {
      messageContainerRef.value.scrollTop = messageContainerRef.value.scrollHeight
    }
  })
}

onMounted(() => {
  checkMobile()
  window.addEventListener('resize', checkMobile)
  loadChatList()
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', checkMobile)
})
</script>
<style scoped>
/* ===== 全局容器 ===== */
.aq-chat-container {
  height: calc(100vh - 120px);
  display: flex;
  flex-direction: column;
  background: linear-gradient(135deg, #f8fafc 0%, #eef2f7 50%, #e8ecf4 100%);
  color: #1e293b;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}
.aq-dark {
  background: linear-gradient(135deg, #0f172a 0%, #1a1e2e 50%, #111827 100%);
  color: #e2e8f0;
}

/* ===== 顶部栏 ===== */
.aq-chat-header {
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  background: rgba(255, 255, 255, 0.72);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  z-index: 10;
}
.aq-dark .aq-chat-header {
  background: rgba(15, 23, 42, 0.8);
  backdrop-filter: blur(20px) saturate(180%);
  border-color: rgba(255, 255, 255, 0.06);
}

/* 品牌 */
.aq-brand {
  display: flex;
  align-items: center;
  gap: 10px;
}
.aq-brand-icon {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  box-shadow: 0 2px 8px rgba(99, 102, 241, 0.3);
}
.aq-brand-text {
  font-size: 15px;
  font-weight: 700;
  letter-spacing: -0.3px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
.aq-dark .aq-brand-text {
  background: linear-gradient(135deg, #818cf8, #a78bfa);
  -webkit-background-clip: text;
  background-clip: text;
}

/* 暗色模式切换 */
.aq-mode-switch {
  cursor: pointer;
  padding: 2px;
}
.aq-mode-track {
  width: 44px;
  height: 24px;
  border-radius: 12px;
  position: relative;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.aq-mode-light {
  background: linear-gradient(135deg, #fbbf24, #f59e0b);
}
.aq-mode-dark {
  background: linear-gradient(135deg, #6366f1, #4f46e5);
}
.aq-mode-thumb {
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
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.15);
}
.aq-mode-dark .aq-mode-thumb {
  left: 22px;
}
.aq-menu-btn {
  color: #64748b !important;
}
.aq-dark .aq-menu-btn {
  color: #94a3b8 !important;
}

/* ===== Body ===== */
.aq-chat-body {
  flex: 1;
  display: flex;
  overflow: hidden;
}
.aq-sidebar-wrapper {
  flex-shrink: 0;
}
.aq-sidebar-overlay {
  position: fixed;
  inset: 0;
  z-index: 50;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(4px);
}
.aq-chat-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* ===== 消息区域 ===== */
.aq-messages {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
  scroll-behavior: smooth;
}
.aq-messages::-webkit-scrollbar {
  width: 6px;
}
.aq-messages::-webkit-scrollbar-track {
  background: transparent;
}
.aq-messages::-webkit-scrollbar-thumb {
  background: rgba(0, 0, 0, 0.12);
  border-radius: 3px;
}
.aq-dark .aq-messages::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.1);
}

/* ===== 空状态 ===== */
.aq-empty-state {
  text-align: center;
  padding: 40px 20px;
}
.aq-empty-icon {
  width: 72px;
  height: 72px;
  margin: 0 auto 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 16px;
  background: linear-gradient(135deg, rgba(99, 102, 241, 0.1), rgba(139, 92, 246, 0.08));
}
.aq-empty-icon-sm {
  width: 56px;
  height: 56px;
  margin-bottom: 16px;
  border-radius: 14px;
}
.aq-empty-svg {
  font-size: 36px;
  color: #6366f1;
}
.aq-dark .aq-empty-svg {
  color: #818cf8;
}
.aq-empty-title {
  font-size: 20px;
  font-weight: 700;
  margin: 0 0 8px;
  color: #1e293b;
  letter-spacing: -0.3px;
}
.aq-dark .aq-empty-title {
  color: #f1f5f9;
}
.aq-empty-desc {
  font-size: 14px;
  color: #64748b;
  margin: 0 0 20px;
  line-height: 1.6;
}
.aq-dark .aq-empty-desc {
  color: #94a3b8;
}
.aq-empty-btn {
  border-radius: 10px !important;
  padding: 10px 24px !important;
  font-weight: 600 !important;
  background: linear-gradient(135deg, #6366f1, #8b5cf6) !important;
  border: none !important;
  box-shadow: 0 4px 14px rgba(99, 102, 241, 0.35) !important;
  transition: all 0.3s !important;
}
.aq-empty-btn:hover {
  box-shadow: 0 6px 20px rgba(99, 102, 241, 0.45) !important;
  transform: translateY(-1px);
}

/* ===== 加载动画 ===== */
.aq-loading-dots {
  display: flex;
  gap: 6px;
  align-items: center;
}
.aq-loading-dots span {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #6366f1;
  animation: aq-bounce 1.4s ease-in-out infinite;
}
.aq-loading-dots span:nth-child(2) {
  animation-delay: 0.16s;
}
.aq-loading-dots span:nth-child(3) {
  animation-delay: 0.32s;
}
@keyframes aq-bounce {
  0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
  40% { transform: scale(1); opacity: 1; }
}
</style>
