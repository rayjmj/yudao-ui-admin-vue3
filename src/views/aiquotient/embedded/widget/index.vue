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
/* ========== Root ========== */
.aq-embedded-widget {
  position: fixed;
  bottom: 0;
  right: 0;
  top: 0;
  left: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, sans-serif;
  font-size: 14px;
  z-index: 99999;
  pointer-events: none;
}

/* ========== Floating Action Button ========== */
.aq-fab {
  position: fixed;
  bottom: 24px;
  right: 24px;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--aq-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.25);
  transition: transform 0.2s, box-shadow 0.2s;
  pointer-events: auto;
}
.aq-fab:hover {
  transform: scale(1.08);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
}

/* ========== Chat Panel ========== */
.aq-chat-panel {
  position: fixed;
  bottom: 24px;
  right: 24px;
  width: 400px;
  height: 600px;
  max-height: calc(100vh - 48px);
  max-width: calc(100vw - 48px);
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 8px 40px rgba(0, 0, 0, 0.15);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  pointer-events: auto;
  animation: aq-slide-up 0.25s ease-out;
}

@keyframes aq-slide-up {
  from { opacity: 0; transform: translateY(20px) scale(0.95); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

/* ========== Header ========== */
.aq-chat-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  background: var(--aq-primary);
  color: #fff;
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
  border-radius: 6px;
  object-fit: cover;
  background: rgba(255, 255, 255, 0.2);
}
.aq-title {
  font-size: 16px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.aq-header-btn {
  background: none;
  border: none;
  color: #fff;
  font-size: 18px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 6px;
  opacity: 0.8;
  transition: opacity 0.15s;
}
.aq-header-btn:hover {
  opacity: 1;
  background: rgba(255, 255, 255, 0.15);
}

/* ========== Messages ========== */
.aq-chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  background: #f7f8fa;
}

.aq-msg {
  display: flex;
  max-width: 88%;
}
.aq-msg-user { align-self: flex-end; }
.aq-msg-bot { align-self: flex-start; }

.aq-msg-bubble {
  padding: 10px 14px;
  border-radius: 12px;
  line-height: 1.6;
  word-break: break-word;
  white-space: pre-wrap;
}
.aq-msg-user .aq-msg-bubble {
  background: var(--aq-primary);
  color: #fff;
  border-bottom-right-radius: 4px;
}
.aq-msg-bot .aq-msg-bubble {
  background: #fff;
  color: #333;
  border-bottom-left-radius: 4px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
}

/* ========== Message content sections ========== */
.aq-section { margin-bottom: 8px; }
.aq-section-label {
  font-size: 11px;
  color: #9ca3af;
  margin-bottom: 4px;
  font-weight: 500;
}
.aq-error-text {
  color: #ef4444;
  font-size: 13px;
  margin-bottom: 4px;
}
.aq-analysis-text {
  font-size: 14px;
  line-height: 1.7;
  margin: 0;
}

/* SQL block */
.aq-sql-block {
  background: #1e293b;
  color: #4ade80;
  border-radius: 6px;
  padding: 8px 10px;
  font-family: 'Fira Code', Consolas, monospace;
  font-size: 12px;
  line-height: 1.5;
  overflow-x: auto;
  white-space: pre-wrap;
  word-break: break-all;
  margin: 0;
}

/* Data table */
.aq-table-wrap {
  overflow-x: auto;
  border-radius: 6px;
  border: 1px solid #e5e7eb;
}
.aq-data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}
.aq-data-table th {
  background: #f3f4f6;
  padding: 5px 8px;
  text-align: left;
  font-weight: 600;
  white-space: nowrap;
  border-bottom: 1px solid #e5e7eb;
}
.aq-data-table td {
  padding: 4px 8px;
  border-bottom: 1px solid #f0f0f0;
  white-space: nowrap;
}
.aq-data-table tbody tr:hover { background: #f9fafb; }
.aq-table-more {
  text-align: center;
  padding: 4px;
  font-size: 11px;
  color: #9ca3af;
}

/* Suggested questions */
.aq-suggest-wrap {
  margin-top: 8px;
  padding-top: 8px;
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
  border: 1px solid var(--aq-primary);
  color: var(--aq-primary);
  border-radius: 12px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
}
.aq-suggest-tag:hover {
  background: var(--aq-primary);
  color: #fff;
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
  border-radius: 50%;
  background: var(--aq-primary);
  opacity: 0.4;
  animation: aq-bounce 1.4s infinite ease-in-out both;
}
.aq-typing span:nth-child(1) { animation-delay: -0.32s; }
.aq-typing span:nth-child(2) { animation-delay: -0.16s; }

@keyframes aq-bounce {
  0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
  40% { transform: scale(1); opacity: 1; }
}

/* ========== Input area ========== */
.aq-chat-input {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  border-top: 1px solid #eee;
  background: #fff;
  flex-shrink: 0;
}
.aq-input {
  flex: 1;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 10px 14px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.15s;
}
.aq-input:focus { border-color: var(--aq-primary); }
.aq-input:disabled { background: #f5f5f5; }
.aq-send-btn {
  width: 40px;
  height: 40px;
  border: none;
  border-radius: 8px;
  background: var(--aq-primary);
  color: #fff;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: opacity 0.15s;
}
.aq-send-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.aq-send-btn:not(:disabled):hover { opacity: 0.9; }

/* ========== Responsive ========== */
@media (max-width: 480px) {
  .aq-chat-panel {
    bottom: 0;
    right: 0;
    width: 100vw;
    height: 100vh;
    max-height: 100vh;
    max-width: 100vw;
    border-radius: 0;
  }
}
</style>
