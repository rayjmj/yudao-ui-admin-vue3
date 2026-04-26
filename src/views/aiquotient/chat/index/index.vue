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
      <div
        v-if="sidebarVisible" class="aq-sidebar-wrapper" :class="{ 'aq-sidebar-overlay': isMobile }"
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

  <!-- 数据源选择弹窗（多数据源时） -->
  <el-dialog v-model="datasourceSelectVisible" title="选择数据源" width="380" :close-on-click-modal="false">
    <div class="flex flex-col gap-10px">
      <el-button
        v-for="ds in myDatasourceList"
        :key="ds.id"
        class="!w-full !justify-start !h-48px !px-16px"
        @click="doCreateChat(ds.id)"
      >
        <Icon icon="ep:data-analysis" class="mr-10px text-16px text-primary" />
        <div class="text-left">
          <div class="font-medium text-14px">{{ ds.name }}</div>
          <div v-if="ds.description" class="text-12px text-gray-400 mt-2px">{{ ds.description }}</div>
        </div>
      </el-button>
    </div>
    <template #footer>
      <el-button @click="datasourceSelectVisible = false">取消</el-button>
    </template>
  </el-dialog>
</template>
<script lang="ts" setup>
import { AqChatApi, AqChatVO, AqChatRecordVO } from '@/api/aiquotient/chat'
import { AqDatasourceApi } from '@/api/aiquotient/datasource'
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

// ===== 数据源选择 =====
const myDatasourceList = ref<any[]>([])
const datasourceSelectVisible = ref(false)

const loadMyDatasourceList = async () => {
  try {
    myDatasourceList.value = await AqDatasourceApi.getMyDatasourceList()
  } catch {}
}

/** 加载会话列表 */
const loadChatList = async () => {
  try {
    chatList.value = await AqChatApi.getChatList()
  } catch {}
}

/** 选择会话 */
const handleSelectChat = async (chatId: number) => {
  currentChatId.value = chatId
  sessionStorage.setItem('aq-last-chat-id', String(chatId))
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
  } finally {
    recordLoading.value = false
    // 必须在 recordLoading=false 之后滚动，否则消息 DOM 还未渲染
    scrollToBottom(true)
  }
}

/** 创建新会话 */
const handleCreateChat = async () => {
  if (myDatasourceList.value.length === 0) {
    await doCreateChat(undefined)
  } else if (myDatasourceList.value.length === 1) {
    await doCreateChat(myDatasourceList.value[0].id)
  } else {
    datasourceSelectVisible.value = true
  }
}

const doCreateChat = async (datasourceId?: number) => {
  datasourceSelectVisible.value = false
  try {
    const chatId = await AqChatApi.createChat({ datasourceId })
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
      sessionStorage.removeItem('aq-last-chat-id')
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
    clarify: null as { question: string; options: string[] } | null,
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
            // 区分权限错误和技术错误，给用户友好提示
            if (data.code === 1041000003) {
              aiMsg.errorMsg = '__NO_PERMISSION__'
            } else {
              aiMsg.errorMsg = data.msg || '请求失败'
            }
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
            case 'clarify':
              aiMsg.clarify = data.data
              aiMsg.finished = true
              sending.value = false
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
              // 首次问答完成后自动生成会话标题
              autoGenerateTitle(question)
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

/** 首次问答完成后自动生成会话标题（取问题前20字） */
const autoGenerateTitle = async (question: string) => {
  if (!currentChatId.value) return
  const chat = chatList.value.find((c) => c.id === currentChatId.value)
  // 仅在标题为空或默认标题时自动生成
  if (chat && (!chat.title || chat.title === '新对话')) {
    const title = question.length > 20 ? question.substring(0, 20) + '...' : question
    try {
      await AqChatApi.renameChat({ id: currentChatId.value, title })
    } catch {}
  }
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

/** 导出数据为 Word 文档 */
const handleExport = async (recordId: number) => {
  try {
    // 动态导入避免模块解析问题
    const { Document, Packer, Paragraph, TextRun, ImageRun, HeadingLevel, AlignmentType, BorderStyle } = await import('docx')
    const fileSaver = await import('file-saver')
    const saveAs = fileSaver.saveAs || fileSaver.default

    // 从本地消息列表中获取问答数据
    const aiMsg = messageList.value.find((m: any) => m.recordId === recordId)
    const aiIdx = messageList.value.indexOf(aiMsg)
    const userMsg = aiIdx > 0 ? messageList.value[aiIdx - 1] : null
    const question = userMsg?.content || ''
    const analysis = aiMsg?.analysis || ''
    const predict = typeof aiMsg?.predict === 'object' ? aiMsg?.predict?.text : (aiMsg?.predict || '')

    // 尝试从 DOM 中获取图表图片（查找该消息对应的 ECharts canvas）
    let chartImage: string | null = null
    try {
      const msgElements = messageContainerRef.value?.querySelectorAll('.aq-msg-ai')
      if (msgElements) {
        // 找到匹配 recordId 的 AI 消息 DOM（按 messageList 中 AI 消息的顺序）
        const aiMsgIndices: number[] = []
        messageList.value.forEach((m: any, i: number) => {
          if (m.role === 'assistant' && m.recordId) aiMsgIndices.push(i)
        })
        const aiOrder = aiMsgIndices.indexOf(aiIdx)
        if (aiOrder >= 0 && aiOrder < msgElements.length) {
          const canvas = msgElements[aiOrder].querySelector('canvas')
          if (canvas) {
            chartImage = canvas.toDataURL('image/png', 1.0)
          }
        }
      }
    } catch {}

    // 构建 Word 文档内容
    const children: any[] = []

    // 标题
    children.push(
      new Paragraph({
        children: [new TextRun({ text: 'AiQuotient 数据分析报告', bold: true, size: 36, font: 'Microsoft YaHei' })],
        heading: HeadingLevel.HEADING_1,
        alignment: AlignmentType.CENTER,
        spacing: { after: 300 }
      })
    )

    // 分隔线
    children.push(
      new Paragraph({
        border: { bottom: { color: 'cccccc', space: 1, style: BorderStyle.SINGLE, size: 6 } },
        spacing: { after: 200 }
      })
    )

    // 用户问题
    if (question) {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: '用户问题', bold: true, size: 28, font: 'Microsoft YaHei', color: '6366f1' })],
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 200, after: 100 }
        }),
        new Paragraph({
          children: [new TextRun({ text: question, size: 22, font: 'Microsoft YaHei' })],
          spacing: { after: 200 }
        })
      )
    }

    // 图表图片
    if (chartImage) {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: '数据可视化', bold: true, size: 28, font: 'Microsoft YaHei', color: '6366f1' })],
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 200, after: 100 }
        })
      )
      try {
        const base64Data = chartImage.split(',')[1]
        const binaryString = atob(base64Data)
        const bytes = new Uint8Array(binaryString.length)
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i)
        }
        children.push(
          new Paragraph({
            children: [
              new ImageRun({
                data: bytes,
                transformation: { width: 560, height: 340 },
                type: 'png'
              })
            ],
            alignment: AlignmentType.CENTER,
            spacing: { after: 200 }
          })
        )
      } catch (imgErr) {
        console.warn('Chart image export failed:', imgErr)
      }
    }

    // 数据分析
    if (analysis) {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: '数据分析', bold: true, size: 28, font: 'Microsoft YaHei', color: '6366f1' })],
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 200, after: 100 }
        })
      )
      const paragraphs = analysis.split('\n').filter((line: string) => line.trim())
      paragraphs.forEach((p: string) => {
        children.push(
          new Paragraph({
            children: [new TextRun({ text: p.trim(), size: 22, font: 'Microsoft YaHei' })],
            spacing: { after: 100 }
          })
        )
      })
    }

    // 趋势预测
    if (predict) {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: '趋势预测', bold: true, size: 28, font: 'Microsoft YaHei', color: '6366f1' })],
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 200, after: 100 }
        })
      )
      const predictParagraphs = (predict || '').split('\n').filter((line: string) => line.trim())
      predictParagraphs.forEach((p: string) => {
        children.push(
          new Paragraph({
            children: [new TextRun({ text: p.trim(), size: 22, font: 'Microsoft YaHei' })],
            spacing: { after: 100 }
          })
        )
      })
    }

    // 页脚
    children.push(
      new Paragraph({
        border: { top: { color: 'cccccc', space: 1, style: BorderStyle.SINGLE, size: 6 } },
        spacing: { before: 300, after: 100 }
      }),
      new Paragraph({
        children: [new TextRun({ text: `导出时间：${new Date().toLocaleString('zh-CN')}`, size: 18, font: 'Microsoft YaHei', color: '999999', italics: true })],
        alignment: AlignmentType.RIGHT
      })
    )

    const doc = new Document({
      sections: [{ children }]
    })

    const blob = await Packer.toBlob(doc)
    const title = question.length > 20 ? question.substring(0, 20) : question
    saveAs(blob, `${title || 'AiQuotient分析报告'}-${recordId}.docx`)
    message.success('导出成功')
  } catch (e) {
    console.error('Export to Word failed:', e)
    message.error('导出失败')
  }
}

/** 滚动到底部，instant=true 瞬间跳转（加载历史），false 平滑滚动（新消息） */
const scrollToBottom = (instant = false) => {
  nextTick(() => {
    // 双重 nextTick 确保 v-if 切换 + 子组件渲染完成后再滚动
    nextTick(() => {
      if (messageContainerRef.value) {
        if (instant) {
          messageContainerRef.value.scrollTop = messageContainerRef.value.scrollHeight
        } else {
          messageContainerRef.value.scrollTo({
            top: messageContainerRef.value.scrollHeight,
            behavior: 'smooth'
          })
        }
      }
    })
  })
}

onMounted(async () => {
  checkMobile()
  window.addEventListener('resize', checkMobile)
  await Promise.all([loadChatList(), loadMyDatasourceList()])
  // 自动恢复上次选中的会话（解决切换页面后回来需要重新点击会话的问题）
  const lastId = Number(sessionStorage.getItem('aq-last-chat-id'))
  if (lastId && chatList.value.find((c: AqChatVO) => c.id === lastId)) {
    await handleSelectChat(lastId)
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', checkMobile)
})
</script>
<style lang="scss" scoped>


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

.aq-chat-container {
  display: flex;
  height: calc(100vh - 120px);
  overflow: hidden;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  color: #1e293b;
  background: linear-gradient(135deg, #f8fafc 0%, #eef2f7 50%, #e8ecf4 100%);
  border-radius: 12px;
  box-shadow: 0 1px 3px rgb(0 0 0 / 4%);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  flex-direction: column;
}

/* ===== 顶部栏 ===== */
.aq-chat-header {
  position: relative;
  z-index: 10;
  display: flex;
  height: 56px;
  padding: 0 20px;
  background: rgb(255 255 255 / 72%);
  border-bottom: 1px solid rgb(0 0 0 / 6%);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  align-items: center;
  justify-content: space-between;
  backdrop-filter: blur(20px) saturate(180%);
}

/* 品牌 */
.aq-brand {
  display: flex;
  align-items: center;
  gap: 10px;
}

.aq-brand-icon {
  display: flex;
  width: 32px;
  height: 32px;
  color: #fff;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  border-radius: 10px;
  box-shadow: 0 2px 8px rgb(99 102 241 / 30%);
  align-items: center;
  justify-content: center;
}

.aq-brand-text {
  font-size: 15px;
  font-weight: 700;
  letter-spacing: -0.3px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

/* 暗色模式切换 */
.aq-mode-switch {
  padding: 2px;
  cursor: pointer;
}

.aq-mode-track {
  position: relative;
  width: 44px;
  height: 24px;
  border-radius: 12px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.aq-mode-light {
  background: linear-gradient(135deg, #fbbf24, #f59e0b);
}

.aq-mode-dark {
  background: linear-gradient(135deg, #6366f1, #4f46e5);

  .aq-mode-thumb {
    left: 22px;
  }
}

.aq-mode-thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  display: flex;
  width: 20px;
  height: 20px;
  background: #fff;
  border-radius: 50%;
  box-shadow: 0 1px 4px rgb(0 0 0 / 15%);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  align-items: center;
  justify-content: center;
}

.aq-menu-btn {
  color: #64748b !important;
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
  background: rgb(0 0 0 / 40%);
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
  padding: 24px;
  overflow-y: auto;
  flex: 1;

  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    background: rgb(0 0 0 / 12%);
    border-radius: 3px;
  }
}

/* ===== 空状态 ===== */
.aq-empty-state {
  padding: 40px 20px;
  text-align: center;
}

.aq-empty-icon {
  display: flex;
  width: 72px;
  height: 72px;
  margin: 0 auto 20px;
  background: linear-gradient(135deg, rgb(99 102 241 / 10%), rgb(139 92 246 / 8%));
  border-radius: 16px;
  align-items: center;
  justify-content: center;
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

.aq-empty-title {
  margin: 0 0 8px;
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.3px;
  color: #1e293b;
}

.aq-empty-desc {
  margin: 0 0 20px;
  font-size: 14px;
  line-height: 1.6;
  color: #64748b;
}

.aq-empty-btn {
  padding: 10px 24px !important;
  font-weight: 600 !important;
  background: linear-gradient(135deg, #6366f1, #8b5cf6) !important;
  border: none !important;
  border-radius: 10px !important;
  box-shadow: 0 4px 14px rgb(99 102 241 / 35%) !important;
  transition: all 0.3s !important;

  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgb(99 102 241 / 45%) !important;
  }
}

/* ===== 加载动画 ===== */
.aq-loading-dots {
  display: flex;
  gap: 6px;
  align-items: center;

  span {
    width: 8px;
    height: 8px;
    background: #6366f1;
    border-radius: 50%;
    animation: aq-bounce 1.4s ease-in-out infinite;

    &:nth-child(2) {
      animation-delay: 0.16s;
    }

    &:nth-child(3) {
      animation-delay: 0.32s;
    }
  }
}

/* ===== 暗色模式覆盖 ===== */
.aq-dark {
  color: #e2e8f0;
  background: linear-gradient(135deg, #0f172a 0%, #1a1e2e 50%, #111827 100%);

  .aq-chat-header {
    background: rgb(15 23 42 / 80%);
    backdrop-filter: blur(20px) saturate(180%);
    border-color: rgb(255 255 255 / 6%);
  }

  .aq-brand-text {
    background: linear-gradient(135deg, #818cf8, #a78bfa);
    background-clip: text;
  }

  .aq-menu-btn {
    color: #94a3b8 !important;
  }

  .aq-messages::-webkit-scrollbar-thumb {
    background: rgb(255 255 255 / 10%);
  }

  .aq-empty-svg {
    color: #818cf8;
  }

  .aq-empty-title {
    color: #f1f5f9;
  }

  .aq-empty-desc {
    color: #94a3b8;
  }
}

/* ===== 全局容器 ===== */
</style>
