<template>
  <div class="aq-sidebar" :class="isDark ? 'aq-sidebar-dark' : 'aq-sidebar-light'">
    <!-- 新建会话按钮 -->
    <div class="aq-sidebar-top">
      <button class="aq-new-chat-btn" @click="emit('create')">
        <Icon icon="ep:plus" class="text-14px" />
        <span>新建会话</span>
      </button>
    </div>
    <!-- 会话列表 -->
    <div class="aq-session-list">
      <div
        v-for="chat in chatList"
        :key="chat.id"
        class="aq-session-item"
        :class="{
          'aq-session-active': chat.id === currentChatId,
          'aq-session-inactive': chat.id !== currentChatId
        }"
        @click="emit('select', chat.id)"
      >
        <div class="aq-session-icon">
          <Icon icon="ep:chat-dot-round" class="text-14px" />
        </div>
        <div class="aq-session-info">
          <div class="aq-session-title-row">
            <Icon v-if="chat.pinned" icon="ep:top" class="aq-pin-icon" />
            <!-- 正在编辑中的重命名 -->
            <input
              v-if="renamingId === chat.id"
              ref="renameInputRef"
              v-model="renameText"
              class="aq-rename-input"
              @click.stop
              @keydown.enter="confirmRename(chat.id)"
              @keydown.esc="cancelRename"
              @blur="confirmRename(chat.id)"
            />
            <span v-else class="aq-session-title">{{ chat.title || '新对话' }}</span>
          </div>
          <div class="aq-session-time">{{ formatTime(chat.createTime) }}</div>
        </div>
        <!-- 更多菜单按钮 -->
        <div class="aq-session-menu" :class="{ 'aq-session-menu--open': menuOpenId === chat.id }" @click.stop>
          <el-dropdown trigger="click" popper-class="app-tool-header-popper" @command="(cmd: string) => handleCommand(cmd, chat)" @visible-change="(v: boolean) => menuOpenId = v ? chat.id : undefined">
            <button class="aq-menu-trigger">
              <Icon icon="ep:more-filled" class="text-14px" />
            </button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="rename">
                  <Icon icon="ep:edit-pen" class="app-user-dropdown-item__icon" />
                  <span class="app-user-dropdown-item__label">重命名</span>
                </el-dropdown-item>
                <el-dropdown-item command="pin">
                  <Icon :icon="chat.pinned ? 'ep:bottom' : 'ep:top'" class="app-user-dropdown-item__icon" />
                  <span class="app-user-dropdown-item__label">{{ chat.pinned ? '取消置顶' : '置顶' }}</span>
                </el-dropdown-item>
                <el-dropdown-item command="delete" divided class="app-user-dropdown-item--danger">
                  <Icon icon="ep:delete" class="app-user-dropdown-item__icon" />
                  <span class="app-user-dropdown-item__label">删除</span>
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>
      <div v-if="chatList.length === 0" class="aq-session-empty">
        <Icon icon="ep:document" class="text-28px mb-8px opacity-40" />
        <span>暂无会话</span>
      </div>
    </div>
  </div>
</template>
<script lang="ts" setup>
import { AqChatVO } from '@/api/aiquotient/chat'
import { formatDate } from '@/utils/formatTime'

defineOptions({ name: 'ChatSidebar' })

defineProps<{
  chatList: AqChatVO[]
  currentChatId?: number
  isDark?: boolean
}>()

const emit = defineEmits<{
  (e: 'select', chatId: number): void
  (e: 'create'): void
  (e: 'delete', chatId: number): void
  (e: 'rename', chatId: number, title: string): void
  (e: 'pin', chatId: number, pinned: boolean): void
}>()

const formatTime = (time: any) => {
  if (!time) return ''
  return formatDate(time)
}

// ===== 重命名 =====
const menuOpenId = ref<number | undefined>(undefined)
const renamingId = ref<number | undefined>(undefined)
const renameText = ref('')
const renameReady = ref(false)
const renameInputRef = ref<HTMLInputElement[]>()

const startRename = (chat: AqChatVO) => {
  renamingId.value = chat.id
  renameText.value = chat.title || ''
  renameReady.value = false
  nextTick(() => {
    // 延迟一帧再允许 blur 提交，避免下拉菜单关闭时的重排导致 blur 误触
    setTimeout(() => {
      renameReady.value = true
      if (renameInputRef.value && renameInputRef.value[0]) {
        renameInputRef.value[0].focus()
        renameInputRef.value[0].select()
      }
    }, 50)
  })
}

const confirmRename = (chatId: number) => {
  if (renamingId.value !== chatId) return
  if (!renameReady.value) return // 还没准备好，忽略误触的 blur
  const text = renameText.value.trim()
  if (text) {
    emit('rename', chatId, text)
  }
  renamingId.value = undefined
}

const cancelRename = () => {
  renamingId.value = undefined
}

// ===== 菜单命令分发 =====
const handleCommand = (command: string, chat: AqChatVO) => {
  switch (command) {
    case 'rename':
      startRename(chat)
      break
    case 'pin':
      emit('pin', chat.id, !chat.pinned)
      break
    case 'delete':
      emit('delete', chat.id)
      break
  }
}
</script>
<style scoped>
.aq-sidebar {
  width: 280px;
  height: 100%;
  display: flex;
  flex-direction: column;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  border-right: 1px solid rgba(0, 0, 0, 0.06);
}
.aq-sidebar-light {
  background: rgba(255, 255, 255, 0.6);
  backdrop-filter: blur(16px) saturate(180%);
  -webkit-backdrop-filter: blur(16px) saturate(180%);
}
.aq-sidebar-dark {
  background: rgba(15, 23, 42, 0.6);
  backdrop-filter: blur(16px) saturate(180%);
  -webkit-backdrop-filter: blur(16px) saturate(180%);
  border-color: rgba(255, 255, 255, 0.06);
}

/* 新建按钮 */
.aq-sidebar-top {
  padding: 16px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.04);
}
.aq-sidebar-dark .aq-sidebar-top {
  border-color: rgba(255, 255, 255, 0.04);
}
.aq-new-chat-btn {
  width: 100%;
  height: 42px;
  border-radius: 10px;
  border: 1.5px dashed rgba(99, 102, 241, 0.35);
  background: rgba(99, 102, 241, 0.06);
  color: #6366f1;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: all 0.25s;
}
.aq-new-chat-btn:hover {
  background: rgba(99, 102, 241, 0.12);
  border-color: #6366f1;
  box-shadow: 0 2px 12px rgba(99, 102, 241, 0.15);
  transform: translateY(-1px);
}
.aq-sidebar-dark .aq-new-chat-btn {
  border-color: rgba(129, 140, 248, 0.3);
  background: rgba(129, 140, 248, 0.08);
  color: #818cf8;
}
.aq-sidebar-dark .aq-new-chat-btn:hover {
  background: rgba(129, 140, 248, 0.15);
  border-color: #818cf8;
}

/* 会话列表 */
.aq-session-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}
.aq-session-list::-webkit-scrollbar {
  width: 4px;
}
.aq-session-list::-webkit-scrollbar-thumb {
  background: rgba(0, 0, 0, 0.08);
  border-radius: 2px;
}
.aq-sidebar-dark .aq-session-list::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.06);
}

/* 会话项 */
.aq-session-item {
  display: flex;
  align-items: center;
  padding: 10px 12px;
  border-radius: 10px;
  cursor: pointer;
  margin-bottom: 2px;
  gap: 10px;
  transition: all 0.2s;
  position: relative;
}
.aq-session-inactive:hover {
  background: rgba(0, 0, 0, 0.04);
}
.aq-sidebar-dark .aq-session-inactive:hover {
  background: rgba(255, 255, 255, 0.04);
}
.aq-session-active {
  background: linear-gradient(135deg, rgba(99, 102, 241, 0.1), rgba(139, 92, 246, 0.08));
  box-shadow: 0 1px 4px rgba(99, 102, 241, 0.1);
}
.aq-sidebar-dark .aq-session-active {
  background: linear-gradient(135deg, rgba(99, 102, 241, 0.15), rgba(139, 92, 246, 0.1));
}

.aq-session-icon {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  background: rgba(99, 102, 241, 0.08);
  color: #6366f1;
  transition: all 0.2s;
}
.aq-session-active .aq-session-icon {
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: #fff;
  box-shadow: 0 2px 6px rgba(99, 102, 241, 0.3);
}
.aq-sidebar-dark .aq-session-icon {
  background: rgba(129, 140, 248, 0.1);
  color: #818cf8;
}
.aq-sidebar-dark .aq-session-active .aq-session-icon {
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: #fff;
}

.aq-session-info {
  flex: 1;
  min-width: 0;
}

.aq-session-title-row {
  display: flex;
  align-items: center;
  gap: 4px;
}

.aq-pin-icon {
  flex-shrink: 0;
  font-size: 11px;
  color: #6366f1;
}
.aq-sidebar-dark .aq-pin-icon {
  color: #818cf8;
}

.aq-session-title {
  font-size: 13px;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #334155;
  line-height: 1.4;
}
.aq-session-active .aq-session-title {
  color: #4f46e5;
  font-weight: 600;
}
.aq-sidebar-dark .aq-session-title {
  color: #cbd5e1;
}
.aq-sidebar-dark .aq-session-active .aq-session-title {
  color: #a5b4fc;
}
.aq-session-time {
  font-size: 11px;
  color: #94a3b8;
  margin-top: 2px;
}
.aq-sidebar-dark .aq-session-time {
  color: #4b5563;
}

/* 重命名输入框 */
.aq-rename-input {
  flex: 1;
  min-width: 0;
  height: 22px;
  padding: 0 6px;
  font-size: 13px;
  font-weight: 500;
  color: #334155;
  background: rgba(255, 255, 255, 0.9);
  border: 1.5px solid rgba(99, 102, 241, 0.4);
  border-radius: 6px;
  outline: none;
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
}
.aq-sidebar-dark .aq-rename-input {
  color: #e2e8f0;
  background: rgba(30, 41, 59, 0.9);
  border-color: rgba(129, 140, 248, 0.4);
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.12);
}

/* 更多菜单 */
.aq-session-menu {
  flex-shrink: 0;
  opacity: 0;
  transition: opacity 0.2s;
}
.aq-session-item:hover .aq-session-menu,
.aq-session-menu--open {
  opacity: 1;
}
.aq-session-active .aq-session-menu {
  opacity: 0;
}
.aq-session-active:hover .aq-session-menu,
.aq-session-active .aq-session-menu--open {
  opacity: 1;
}

.aq-menu-trigger {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  border: none;
  background: transparent;
  color: #64748b;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}
.aq-menu-trigger:hover {
  background: rgba(0, 0, 0, 0.06);
  color: #334155;
}
.aq-sidebar-dark .aq-menu-trigger {
  color: #94a3b8;
}
.aq-sidebar-dark .aq-menu-trigger:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #e2e8f0;
}

/* 空状态 */
.aq-session-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40px 20px;
  color: #94a3b8;
  font-size: 13px;
}
.aq-sidebar-dark .aq-session-empty {
  color: #4b5563;
}
</style>
