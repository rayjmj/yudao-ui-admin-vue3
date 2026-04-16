<template>
  <div class="aq-embedded-widget" :style="widgetCssVars">
    <!-- 浮动按钮 -->
    <div v-if="!chatOpen" class="aq-fab" @click="openChat">
      <svg viewBox="0 0 24 24" width="28" height="28" fill="#fff">
        <path
          d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H5.17L4 17.17V4h16v12z"
        />
        <path d="M7 9h10v2H7zm0-3h10v2H7zm0 6h7v2H7z" />
      </svg>
    </div>

    <!-- 聊天面板 -->
    <div v-if="chatOpen" class="aq-chat-panel">
      <!-- 头部 -->
      <div class="aq-chat-header">
        <div class="aq-chat-header-left">
          <img v-if="config.logoUrl" :src="config.logoUrl" class="aq-logo" alt="logo" />
          <span class="aq-title">{{ config.name || '智能助手' }}</span>
        </div>
        <div class="flex items-center gap-1">
          <button class="aq-header-btn" @click="handleNewChat" title="新对话">↻</button>
          <button class="aq-header-btn" @click="closeChat" title="关闭">✕</button>
        </div>
      </div>

      <!-- 消息列表 -->
      <div class="aq-chat-messages" ref="messagesRef">
        <!-- 欢迎语 -->
        <div v-if="config.welcomeMsg && messages.length === 0" class="aq-msg aq-msg-bot">
          <div class="aq-msg-bubble">{{ config.welcomeMsg }}</div>
        </div>
        <!-- 消息列表 -->
        <div
          v-for="(msg, idx) in messages"
          :key="idx"
          class="aq-msg"
          :class="msg.role === 'user' ? 'aq-msg-user' : 'aq-msg-bot'"
        >
          <div class="aq-msg-bubble">
            <!-- 用户消息 -->
            <template v-if="msg.role === 'user'">{{ msg.content }}</template>
            <!-- AI 消息 -->
            <template v-else>
              <!-- 错误 -->
              <div v-if="msg.errorMsg" class="aq-error-text">⚠ {{ msg.errorMsg }}</div>
              <!-- SQL -->
              <div v-if="msg.sql" class="aq-section">
                <div class="aq-section-label">SQL</div>
                <pre class="aq-sql-block"><code>{{ msg.sql }}</code></pre>
              </div>
              <!-- 数据表格 -->
              <div v-if="msg.sqlData" class="aq-section">
                <div class="aq-section-label">查询结果</div>
                <div class="aq-table-wrap">
                  <table class="aq-data-table">
                    <thead>
                      <tr>
                        <th v-for="col in getTableColumns(msg.sqlData)" :key="col">{{ col }}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(row, rIdx) in getTableRows(msg.sqlData)" :key="rIdx">
                        <td v-for="col in getTableColumns(msg.sqlData)" :key="col">{{ row[col] }}</td>
                      </tr>
                    </tbody>
                  </table>
                  <div v-if="getTableRows(msg.sqlData).length >= 20" class="aq-table-more">
                    仅显示前 20 条
                  </div>
                </div>
              </div>
              <!-- 分析 -->
              <div v-if="msg.analysis" class="aq-section">
                <p class="aq-analysis-text">{{ msg.analysis }}</p>
              </div>
              <!-- 推荐问题 -->
              <div v-if="parseQuestions(msg.recommendedQuestions).length > 0" class="aq-suggest-wrap">
                <div class="aq-section-label">你可能还想问：</div>
                <div class="aq-suggest-list">
                  <span
                    v-for="(q, qi) in parseQuestions(msg.recommendedQuestions)"
                    :key="qi"
                    class="aq-suggest-tag"
                    @click="handleSendQuestion(q)"
                  >{{ q }}</span>
                </div>
              </div>
              <!-- 加载中 -->
              <div v-if="!msg.finished && !msg.errorMsg" class="aq-typing">
                <span></span><span></span><span></span>
              </div>
            </template>
          </div>
        </div>
      </div>

      <!-- 输入区域 -->
      <div class="aq-chat-input">
        <input
          v-model="inputText"
          @keyup.enter="sendMessage"
          :placeholder="loading ? '正在回答中...' : '请输入您的问题...'"
          :disabled="loading"
          class="aq-input"
        />
        <button class="aq-send-btn" @click="sendMessage" :disabled="loading || !inputText.trim()">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, nextTick, watch } from 'vue'
import { useRoute } from 'vue-router'

defineOptions({ name: 'AqEmbeddedWidget' })

const route = useRoute()
const assistantId = computed(() => route.params.assistantId as string)

// API base URL
const API_BASE = import.meta.env.VITE_BASE_URL + import.meta.env.VITE_API_URL

// State
const chatOpen = ref(false)
const loading = ref(false)
const inputText = ref('')
const chatId = ref<number | null>(null)
const messagesRef = ref<HTMLElement>()

interface ChatConfig {
  name: string
  welcomeMsg: string
  logoUrl: string
  themeColor: string
}

const config = reactive<ChatConfig>({
  name: '',
  welcomeMsg: '',
  logoUrl: '',
  themeColor: '#4F46E5'
})

const messages = ref<any[]>([])

// Dynamic CSS variables based on theme
const widgetCssVars = computed(() => ({
  '--aq-primary': config.themeColor || '#4F46E5',
  '--aq-primary-light': (config.themeColor || '#4F46E5') + '20'
}))

// Scroll to bottom
const scrollToBottom = () => {
  nextTick(() => {
    if (messagesRef.value) {
      messagesRef.value.scrollTop = messagesRef.value.scrollHeight
    }
  })
}

watch(messages, scrollToBottom, { deep: true })

// ===== 工具函数 =====
const getTableColumns = (sqlData: string): string[] => {
  try {
    const parsed = typeof sqlData === 'string' ? JSON.parse(sqlData) : sqlData
    if (Array.isArray(parsed) && parsed.length > 0) return Object.keys(parsed[0])
  } catch {}
  return []
}

const getTableRows = (sqlData: string): any[] => {
  try {
    const parsed = typeof sqlData === 'string' ? JSON.parse(sqlData) : sqlData
    if (Array.isArray(parsed)) return parsed.slice(0, 20)
  } catch {}
  return []
}

const parseQuestions = (raw: string): string[] => {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

// Fetch config
const fetchConfig = async () => {
  try {
    const res = await fetch(`${API_BASE}/aiquotient/embedded-chat/${assistantId.value}/config`)
    const json = await res.json()
    if (json.code === 0 && json.data) {
      Object.assign(config, json.data)
    }
  } catch (e) {
    console.error('Failed to fetch assistant config', e)
  }
}

// Create anonymous chat
const ensureChat = async (): Promise<number | null> => {
  if (chatId.value) return chatId.value
  try {
    const res = await fetch(`${API_BASE}/aiquotient/embedded-chat/${assistantId.value}/chat/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    })
    const json = await res.json()
    if (json.code === 0 && json.data) {
      chatId.value = json.data
      return json.data
    }
    console.error('Failed to create chat:', json.msg)
    return null
  } catch (e) {
    console.error('Failed to create chat', e)
    return null
  }
}

// Open chat panel
const openChat = async () => {
  chatOpen.value = true
  if (!chatId.value) {
    await ensureChat()
  }
}

// Close chat panel
const closeChat = () => {
  chatOpen.value = false
}

// New chat
const handleNewChat = async () => {
  messages.value = []
  chatId.value = null
  await ensureChat()
}

// Send message via click or enter
const sendMessage = () => {
  const question = inputText.value.trim()
  if (!question || loading.value) return
  handleSendQuestion(question)
}

// Send a question (from input or suggested question click)
const handleSendQuestion = async (question: string) => {
  if (loading.value) return

  // Ensure chat exists
  const cid = await ensureChat()
  if (!cid) {
    messages.value.push({
      role: 'assistant', content: '', errorMsg: '无法创建会话，请稍后重试', finished: true
    })
    return
  }

  // Add user message
  messages.value.push({ role: 'user', content: question })
  inputText.value = ''
  loading.value = true

  // Prepare AI message slot (reactive object for live updates)
  const aiMsg = reactive({
    role: 'assistant',
    sql: '',
    sqlData: '',
    chartConfig: '',
    analysis: '',
    errorMsg: '',
    finished: false,
    recommendedQuestions: ''
  })
  messages.value.push(aiMsg)
  scrollToBottom()

  try {
    const response = await fetch(
      `${API_BASE}/aiquotient/embedded-chat/${assistantId.value}/stream`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, chatId: cid })
      }
    )

    if (!response.ok || !response.body) {
      aiMsg.errorMsg = '请求失败，请稍后重试'
      aiMsg.finished = true
      loading.value = false
      return
    }

    // Read SSE stream manually (no external dependency needed for public widget)
    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })

      // Parse SSE events from buffer
      const lines = buffer.split('\n')
      buffer = lines.pop() || '' // keep incomplete line in buffer

      let currentEvent = ''
      for (const line of lines) {
        if (line.startsWith('event:')) {
          currentEvent = line.slice(6).trim()
        } else if (line.startsWith('data:')) {
          const dataStr = line.slice(5).trim()
          if (!dataStr) continue
          try {
            const payload = JSON.parse(dataStr)
            if (payload.code !== 0) {
              aiMsg.errorMsg = payload.msg || '请求失败'
              aiMsg.finished = true
              loading.value = false
              return
            }
            // Handle SSE events matching NL2SQL engine output
            switch (currentEvent) {
              case 'sql':
                aiMsg.sql = payload.data
                break
              case 'sql-data':
                aiMsg.sqlData = typeof payload.data === 'string'
                  ? payload.data : JSON.stringify(payload.data)
                break
              case 'chart-result':
                aiMsg.chartConfig = typeof payload.data === 'string'
                  ? payload.data : JSON.stringify(payload.data)
                break
              case 'brief':
              case 'analysis':
                aiMsg.analysis = payload.data
                break
              case 'guess':
                aiMsg.recommendedQuestions = typeof payload.data === 'string'
                  ? payload.data : JSON.stringify(payload.data)
                break
              case 'finish':
                aiMsg.finished = true
                loading.value = false
                break
              case 'error':
                aiMsg.errorMsg = payload.data || payload.msg || '未知错误'
                aiMsg.finished = true
                loading.value = false
                break
            }
            scrollToBottom()
          } catch {
            // skip unparseable lines
          }
        }
      }
    }
  } catch (e) {
    console.error('Stream error', e)
    if (!aiMsg.errorMsg) {
      aiMsg.errorMsg = '连接异常，请稍后重试'
    }
    aiMsg.finished = true
  } finally {
    loading.value = false
    aiMsg.finished = true
    scrollToBottom()
  }
}

// Init
onMounted(() => {
  if (assistantId.value) {
    fetchConfig()
  }
})
</script>

<style scoped>


@keyframes aq-slide-up {
  from {
    opacity: 0;
    transform: translateY(20px) scale(0.95);
  }

  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes aq-bounce {
  0%,
  80%,
  100% {
    opacity: 0.4;
    transform: scale(0.6);
  }

  40% {
    opacity: 1;
    transform: scale(1);
  }
}

/* ========== Responsive ========== */
@media (width <= 480px) {
  .aq-chat-panel {
    right: 0;
    bottom: 0;
    width: 100vw;
    height: 100vh;
    max-width: 100vw;
    max-height: 100vh;
    border-radius: 0;
  }
}

.aq-embedded-widget {
  position: fixed;
  inset: 0;
  z-index: 99999;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, sans-serif;
  font-size: 14px;
  pointer-events: none;
}

/* ========== Floating Action Button ========== */
.aq-fab {
  position: fixed;
  right: 24px;
  bottom: 24px;
  display: flex;
  width: 56px;
  height: 56px;
  pointer-events: auto;
  cursor: pointer;
  background: var(--aq-primary);
  border-radius: 50%;
  box-shadow: 0 4px 14px rgb(0 0 0 / 25%);
  transition: transform 0.2s, box-shadow 0.2s;
  align-items: center;
  justify-content: center;
}

.aq-fab:hover {
  transform: scale(1.08);
  box-shadow: 0 6px 20px rgb(0 0 0 / 30%);
}

/* ========== Chat Panel ========== */
.aq-chat-panel {
  position: fixed;
  right: 24px;
  bottom: 24px;
  display: flex;
  width: 400px;
  height: 600px;
  max-width: calc(100vw - 48px);
  max-height: calc(100vh - 48px);
  overflow: hidden;
  pointer-events: auto;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 8px 40px rgb(0 0 0 / 15%);
  animation: aq-slide-up 0.25s ease-out;
  flex-direction: column;
}

/* ========== Header ========== */
.aq-chat-header {
  display: flex;
  padding: 14px 16px;
  color: #fff;
  background: var(--aq-primary);
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
}

.aq-chat-header-left {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.aq-logo {
  width: 32px;
  height: 32px;
  background: rgb(255 255 255 / 20%);
  border-radius: 6px;
  object-fit: cover;
}

.aq-title {
  overflow: hidden;
  font-size: 16px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.aq-header-btn {
  padding: 4px 8px;
  font-size: 18px;
  color: #fff;
  cursor: pointer;
  background: none;
  border: none;
  border-radius: 6px;
  opacity: 0.8;
  transition: opacity 0.15s;
}

.aq-header-btn:hover {
  background: rgb(255 255 255 / 15%);
  opacity: 1;
}

/* ========== Messages ========== */
.aq-chat-messages {
  display: flex;
  padding: 16px;
  overflow-y: auto;
  background: #f7f8fa;
  flex: 1;
  flex-direction: column;
  gap: 12px;
}

.aq-msg {
  display: flex;
  max-width: 88%;
}

.aq-msg-user { align-self: flex-end; }

.aq-msg-bot { align-self: flex-start; }

.aq-msg-bubble {
  padding: 10px 14px;
  line-height: 1.6;
  word-break: break-word;
  white-space: pre-wrap;
  border-radius: 12px;
}

.aq-msg-user .aq-msg-bubble {
  color: #fff;
  background: var(--aq-primary);
  border-bottom-right-radius: 4px;
}

.aq-msg-bot .aq-msg-bubble {
  color: #333;
  background: #fff;
  border-bottom-left-radius: 4px;
  box-shadow: 0 1px 4px rgb(0 0 0 / 6%);
}

/* ========== Message content sections ========== */
.aq-section { margin-bottom: 8px; }

.aq-section-label {
  margin-bottom: 4px;
  font-size: 11px;
  font-weight: 500;
  color: #9ca3af;
}

.aq-error-text {
  margin-bottom: 4px;
  font-size: 13px;
  color: #ef4444;
}

.aq-analysis-text {
  margin: 0;
  font-size: 14px;
  line-height: 1.7;
}

/* SQL block */
.aq-sql-block {
  padding: 8px 10px;
  margin: 0;
  overflow-x: auto;
  font-family: 'Fira Code', Consolas, monospace;
  font-size: 12px;
  line-height: 1.5;
  color: #4ade80;
  word-break: break-all;
  white-space: pre-wrap;
  background: #1e293b;
  border-radius: 6px;
}

/* Data table */
.aq-table-wrap {
  overflow-x: auto;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
}

.aq-data-table {
  width: 100%;
  font-size: 12px;
  border-collapse: collapse;
}

.aq-data-table th {
  padding: 5px 8px;
  font-weight: 600;
  text-align: left;
  white-space: nowrap;
  background: #f3f4f6;
  border-bottom: 1px solid #e5e7eb;
}

.aq-data-table td {
  padding: 4px 8px;
  white-space: nowrap;
  border-bottom: 1px solid #f0f0f0;
}

.aq-data-table tbody tr:hover { background: #f9fafb; }

.aq-table-more {
  padding: 4px;
  font-size: 11px;
  color: #9ca3af;
  text-align: center;
}

/* Suggested questions */
.aq-suggest-wrap {
  padding-top: 8px;
  margin-top: 8px;
  border-top: 1px solid #f0f0f0;
}

.aq-suggest-list {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.aq-suggest-tag {
  display: inline-block;
  padding: 2px 8px;
  font-size: 12px;
  color: var(--aq-primary);
  cursor: pointer;
  border: 1px solid var(--aq-primary);
  border-radius: 12px;
  transition: all 0.2s;
}

.aq-suggest-tag:hover {
  color: #fff;
  background: var(--aq-primary);
}

/* ========== Typing indicator ========== */
.aq-typing {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 0;
}

.aq-typing span {
  width: 7px;
  height: 7px;
  background: var(--aq-primary);
  border-radius: 50%;
  opacity: 0.4;
  animation: aq-bounce 1.4s infinite ease-in-out both;
}

.aq-typing span:nth-child(1) { animation-delay: -0.32s; }

.aq-typing span:nth-child(2) { animation-delay: -0.16s; }

/* ========== Input area ========== */
.aq-chat-input {
  display: flex;
  padding: 12px 16px;
  background: #fff;
  border-top: 1px solid #eee;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.aq-input {
  padding: 10px 14px;
  font-size: 14px;
  border: 1px solid #ddd;
  border-radius: 8px;
  outline: none;
  transition: border-color 0.15s;
  flex: 1;
}

.aq-input:focus { border-color: var(--aq-primary); }

.aq-input:disabled { background: #f5f5f5; }

.aq-send-btn {
  display: flex;
  width: 40px;
  height: 40px;
  color: #fff;
  cursor: pointer;
  background: var(--aq-primary);
  border: none;
  border-radius: 8px;
  transition: opacity 0.15s;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.aq-send-btn:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.aq-send-btn:not(:disabled):hover { opacity: 0.9; }

/* ========== Root ========== */
</style>
