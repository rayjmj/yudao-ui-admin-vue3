<template>
  <ContentWrap>
    <div class="im-wrap">
      <!-- 左侧会话列表 -->
      <div class="im-side">
        <div class="im-side-header">
          <span>会话列表</span>
          <el-button type="primary" link :icon="Plus" title="发起聊天" @click="showNewChat = true" />
        </div>
        <div v-loading="loadingList" class="im-list">
          <template v-if="!rcReady">
            <div class="im-empty-tip">IM 未配置或未就绪</div>
          </template>
          <template v-else-if="subscriptions.length === 0">
            <div class="im-empty-tip">暂无会话</div>
          </template>
          <template v-else>
            <div
              v-for="s in subscriptions"
              :key="s.rid"
              class="im-item"
              :class="{ active: currentRoomId === s.rid }"
              @click="selectRoom(s)"
            >
              <span class="im-item-name">{{ s.name || s.rid }}</span>
              <span v-if="(s.unread || 0) > 0" class="im-item-badge">{{ s.unread }}</span>
            </div>
          </template>
        </div>
      </div>
      <!-- 右侧聊天区域 -->
      <div class="im-main">
        <template v-if="!currentRoomId">
          <div class="im-placeholder">请从左侧选择会话</div>
        </template>
        <template v-else>
          <div class="im-chat-header">{{ currentRoomName }}</div>
          <div ref="messageListRef" class="im-messages" v-loading="loadingHistory">
            <div v-for="m in messages" :key="m._id" class="im-msg">
              <span class="im-msg-sender">{{ m.u?.name || m.u?.username || '未知' }}</span>
              <!-- 文本消息 -->
              <div v-if="m.msg" class="im-msg-bubble">{{ m.msg }}</div>
              <!-- 附件：图片 / 文件 -->
              <template v-if="m.attachments && m.attachments.length > 0">
                <template v-for="(att, idx) in m.attachments" :key="idx">
                  <template v-if="att.image_url">
                    <img
                      :src="getRcFileUrl(att.image_url)"
                      :alt="att.title || '图片'"
                      class="im-msg-image"
                      @click="previewImage(getRcFileUrl(att.image_url))"
                    />
                    <a
                      v-if="att.title_link"
                      :href="getRcFileUrl(att.title_link)"
                      target="_blank"
                      class="im-msg-file im-msg-file-secondary"
                    >{{ att.title || '查看原图' }}</a>
                  </template>
                  <a
                    v-else-if="att.title_link"
                    :href="getRcFileUrl(att.title_link)"
                    target="_blank"
                    class="im-msg-file"
                  >
                    <el-icon><Paperclip /></el-icon>
                    {{ att.title || '文件' }}
                  </a>
                </template>
              </template>
              <span class="im-msg-time">{{ formatTime(m.ts) }}</span>
            </div>
            <div v-if="!loadingHistory && messages.length === 0" class="im-empty-tip">暂无消息</div>
          </div>
          <div class="im-input-row">
            <el-input
              v-model="inputText"
              type="textarea"
              :rows="2"
              placeholder="输入消息..."
              maxlength="2000"
              show-word-limit
              @keydown.enter.exact.prevent="handleSend"
            />
            <div class="im-input-actions">
              <el-tooltip content="发送图片/文件" placement="top">
                <el-button :icon="Paperclip" circle @click="fileInputRef?.click()" />
              </el-tooltip>
              <el-button type="primary" :loading="sending" @click="handleSend">发送</el-button>
            </div>
            <input
              ref="fileInputRef"
              type="file"
              accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.zip,.rar,.txt"
              style="display: none"
              @change="handleFileSelect"
            />
          </div>
        </template>
      </div>
    </div>
  </ContentWrap>

  <!-- 发起聊天对话框 -->
  <el-dialog v-model="showNewChat" title="发起聊天" width="480px" :close-on-click-modal="true">
    <el-input
      v-model="userSearchKey"
      placeholder="搜索用户..."
      clearable
      class="im-user-search"
    />
    <div class="im-user-list">
      <div
        v-for="u in filteredUsers"
        :key="u.id"
        class="im-user-item"
        @click="startChat(u)"
      >
        <span class="im-user-name">{{ u.nickname || u.username }}</span>
        <span class="im-user-dept">{{ u.deptName || '' }}</span>
      </div>
      <div v-if="filteredUsers.length === 0" class="im-empty-tip">无匹配用户</div>
    </div>
  </el-dialog>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import { Plus, Paperclip } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { rocketChatProxy, getRocketChatToken, createRocketChatDm, uploadRocketChatFile } from '@/api/system/rocketChat'
import { getSimpleUserList } from '@/api/system/user'
import { getAccessToken } from '@/utils/auth'

defineOptions({ name: 'Im' })

const rcReady = ref(false)
const loadingList = ref(true)
const subscriptions = ref<Array<{ rid: string; name: string; t: string; unread?: number }>>([])
const currentRoomId = ref('')
const currentRoomName = ref('')
const currentRoomType = ref('d')
interface RcAttachment {
  title?: string
  title_link?: string
  image_url?: string
  image_type?: string
  type?: string
  description?: string
}
interface RcFile {
  _id: string
  name?: string
  type?: string
}
interface RcMsg {
  _id: string
  msg: string
  ts?: string
  u?: { username?: string; name?: string }
  attachments?: RcAttachment[]
  file?: RcFile
}
const messages = ref<RcMsg[]>([])
const loadingHistory = ref(false)
const inputText = ref('')
const sending = ref(false)
const messageListRef = ref<HTMLElement>()
const fileInputRef = ref<HTMLInputElement>()
const rcServerUrl = ref('')

function formatTime(ts?: string) {
  if (!ts) return ''
  try {
    return new Date(ts).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
  } catch {
    return ''
  }
}

async function loadToken() {
  try {
    const res = await getRocketChatToken()
    rcReady.value = !!(res && res.authToken && res.serverUrl)
    if (res?.serverUrl) rcServerUrl.value = res.serverUrl.replace(/\/$/, '')
    return !!rcReady.value
  } catch {
    rcReady.value = false
    return false
  }
}

async function loadSubscriptions() {
  loadingList.value = true
  try {
    const ok = await loadToken()
    if (!ok) {
      subscriptions.value = []
      return
    }
    const res = await rocketChatProxy({
      path: '/subscriptions.get',
      method: 'GET'
    })
    const list = (res?.update || res?.subscriptions || []) as Array<{ rid: string; name: string; fname?: string; t: string; unread?: number }>
    const filtered = Array.isArray(list) ? list.filter((s) => s.rid && s.name) : []
    // 将 RC 用户名（如 yu_1）映射回系统用户真实姓名
    subscriptions.value = filtered.map((s) => {
      let displayName = s.fname || s.name // fname 是 RC 的 friendly name
      // 如果还是 yu_ 开头，从用户列表中查找真实姓名
      if (displayName.startsWith('yu_')) {
        const yudaoId = parseInt(displayName.substring(3), 10)
        if (!isNaN(yudaoId)) {
          const user = userList.value.find((u) => u.id === yudaoId)
          if (user) displayName = user.nickname || user.username || displayName
        }
      }
      return { ...s, name: displayName }
    })
  } catch {
    subscriptions.value = []
  } finally {
    loadingList.value = false
  }
}

function getHistoryPath(t: string) {
  if (t === 'd') return '/im.history'
  if (t === 'p') return '/groups.history'
  return '/channels.history'
}

async function loadHistory() {
  if (!currentRoomId.value) return
  loadingHistory.value = true
  try {
    const res = await rocketChatProxy({
      path: getHistoryPath(currentRoomType.value),
      method: 'GET',
      params: { roomId: currentRoomId.value, count: 50 }
    })
    const list = (res?.messages || []) as RcMsg[]
    messages.value = Array.isArray(list) ? list.reverse() : []
    nextTick(() => {
      messageListRef.value?.scrollTo?.({ top: (messageListRef.value?.scrollHeight ?? 0), behavior: 'smooth' })
    })
  } catch {
    messages.value = []
  } finally {
    loadingHistory.value = false
  }
}

function selectRoom(s: { rid: string; name: string; t: string }) {
  currentRoomId.value = s.rid
  currentRoomName.value = s.name || s.rid
  currentRoomType.value = s.t || 'd'
  loadHistory()
  markRead(s.rid)
}

async function markRead(rid: string) {
  try {
    await rocketChatProxy({ path: '/subscriptions.read', method: 'POST', params: { rid } })
    // 清除本地角标
    const sub = subscriptions.value.find((s) => s.rid === rid)
    if (sub) sub.unread = 0
  } catch {
    // 忽略
  }
}

async function handleSend() {
  const text = inputText.value?.trim()
  if (!text || !currentRoomId.value || sending.value) return
  sending.value = true
  inputText.value = ''
  try {
    const res = await rocketChatProxy({
      path: '/chat.sendMessage',
      method: 'POST',
      params: { message: { rid: currentRoomId.value, msg: text } }
    })
    const msg = res?.message
    if (msg) {
      messages.value.push(msg)
      nextTick(() => {
        messageListRef.value?.scrollTo?.({ top: (messageListRef.value?.scrollHeight ?? 0), behavior: 'smooth' })
      })
    }
  } finally {
    sending.value = false
  }
}

// ========== 文件上传 & RC 文件 URL ==========

/** 将 RC 相对路径转为后端代理 URL（解决浏览器无法带 RC 认证头的问题） */
function getRcFileUrl(path?: string) {
  if (!path) return ''
  if (path.startsWith('http')) return path
  // 通过后端文件代理下载 RC 文件，附带 yudao access token 做认证
  const accessToken = getAccessToken()
  return import.meta.env.VITE_BASE_URL + '/admin-api/system/rocket-chat/file-proxy?path=' + encodeURIComponent(path)
    + (accessToken ? '&token=' + encodeURIComponent(accessToken) : '')
}

async function handleFileSelect(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  if (!currentRoomId.value) {
    ElMessage.warning('请先选择一个会话')
    return
  }
  input.value = '' // 重置，允许重复选同一文件
  sending.value = true
  try {
    const res = await uploadRocketChatFile(currentRoomId.value, file)
    if (!res) {
      ElMessage.error('上传失败：服务端返回为空，请检查后端日志')
      return
    }
    // 上传成功后重新加载历史
    await new Promise((r) => setTimeout(r, 500))
    await loadHistory()
    ElMessage.success('发送成功')
  } catch {
    ElMessage.error('文件上传失败')
  } finally {
    sending.value = false
  }
}

function previewImage(url: string) {
  window.open(url, '_blank')
}

// ========== 发起新聊天 ==========
const showNewChat = ref(false)
const userSearchKey = ref('')
const userList = ref<Array<{ id: number; nickname: string; username: string; deptName?: string }>>([])

const filteredUsers = computed(() => {
  const key = userSearchKey.value.trim().toLowerCase()
  if (!key) return userList.value
  return userList.value.filter(
    (u) =>
      (u.nickname || '').toLowerCase().includes(key) ||
      (u.username || '').toLowerCase().includes(key) ||
      (u.deptName || '').toLowerCase().includes(key)
  )
})

async function loadUsers() {
  try {
    const list = await getSimpleUserList()
    userList.value = Array.isArray(list) ? list : []
  } catch {
    userList.value = []
  }
}

async function startChat(user: { id: number; nickname: string; username: string }) {
  try {
    const res = await createRocketChatDm(user.id)
    if (res && res.roomId) {
      showNewChat.value = false
      await loadSubscriptions()
      selectRoom({ rid: res.roomId, name: res.displayName || user.nickname || user.username, t: 'd' })
    } else {
      ElMessage.warning('创建会话失败，请稍后重试')
    }
  } catch {
    ElMessage.error('发起聊天失败')
  }
}

onMounted(async () => {
  await loadUsers()
  loadSubscriptions()
})
</script>

<style scoped lang="scss">
.im-wrap {
  display: flex;
  height: calc(100vh - 120px);
  min-height: 400px;
  border: 1px solid var(--el-border-color);
  border-radius: 8px;
  overflow: hidden;
}
.im-side {
  width: 280px;
  border-right: 1px solid var(--el-border-color);
  display: flex;
  flex-direction: column;
  .im-side-header {
    padding: 12px 16px;
    font-weight: 600;
    border-bottom: 1px solid var(--el-border-color-lighter);
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .im-list {
    flex: 1;
    overflow-y: auto;
  }
  .im-item {
    padding: 12px 16px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid var(--el-border-color-lighter);
    &:hover,
    &.active {
      background: var(--el-fill-color-light);
    }
    .im-item-name {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .im-item-badge {
      background: var(--el-color-danger);
      color: #fff;
      font-size: 12px;
      min-width: 18px;
      height: 18px;
      border-radius: 9px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 0 4px;
    }
  }
}
.im-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  .im-placeholder {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--el-text-color-secondary);
  }
  .im-chat-header {
    padding: 12px 16px;
    border-bottom: 1px solid var(--el-border-color-lighter);
    font-weight: 600;
  }
  .im-messages {
    flex: 1;
    overflow-y: auto;
    padding: 16px;
  }
  .im-msg {
    margin-bottom: 16px;
    .im-msg-sender {
      font-size: 12px;
      color: var(--el-text-color-secondary);
      display: block;
      margin-bottom: 4px;
    }
    .im-msg-bubble {
      display: inline-block;
      max-width: 70%;
      padding: 10px 14px;
      background: var(--el-fill-color-light);
      border-radius: 8px;
      font-size: 14px;
    }
    .im-msg-time {
      font-size: 11px;
      color: var(--el-text-color-placeholder);
      display: block;
      margin-top: 4px;
    }
  }
  .im-msg-image {
    max-width: 240px;
    max-height: 240px;
    border-radius: 8px;
    cursor: pointer;
    display: block;
    margin-top: 4px;
    &:hover {
      opacity: 0.85;
    }
  }
  .im-msg-file {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 8px 12px;
    background: var(--el-fill-color-light);
    border-radius: 6px;
    font-size: 13px;
    color: var(--el-color-primary);
    text-decoration: none;
    margin-top: 4px;
    &:hover {
      background: var(--el-fill-color);
    }
    &.im-msg-file-secondary {
      font-size: 12px;
      padding: 4px 8px;
      color: var(--el-text-color-secondary);
    }
  }
  .im-input-row {
    padding: 12px 16px;
    border-top: 1px solid var(--el-border-color-lighter);
    display: flex;
    gap: 12px;
    align-items: flex-end;
    .el-input {
      flex: 1;
    }
    .im-input-actions {
      display: flex;
      gap: 8px;
      align-items: flex-end;
    }
  }
}
.im-empty-tip {
  padding: 24px;
  text-align: center;
  color: var(--el-text-color-secondary);
  font-size: 14px;
}
.im-user-search {
  margin-bottom: 12px;
}
.im-user-list {
  max-height: 360px;
  overflow-y: auto;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 4px;
}
.im-user-item {
  padding: 10px 16px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid var(--el-border-color-lighter);
  &:last-child {
    border-bottom: none;
  }
  &:hover {
    background: var(--el-fill-color-light);
  }
  .im-user-name {
    font-size: 14px;
    color: var(--el-text-color-primary);
  }
  .im-user-dept {
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }
}
</style>
