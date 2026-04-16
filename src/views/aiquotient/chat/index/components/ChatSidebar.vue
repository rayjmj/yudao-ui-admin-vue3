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
<style lang="scss" scoped>
.aq-sidebar {
  display: flex;
  width: 280px;
  height: 100%;
  border-right: 1px solid rgb(0 0 0 / 6%);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  flex-direction: column;
}

.aq-sidebar-light {
  background: rgb(255 255 255 / 60%);
  backdrop-filter: blur(16px) saturate(180%);
}

/* 新建按钮 */
.aq-sidebar-top {
  padding: 16px;
  border-bottom: 1px solid rgb(0 0 0 / 4%);
}

.aq-new-chat-btn {
  display: flex;
  width: 100%;
  height: 42px;
  font-size: 14px;
  font-weight: 600;
  color: #6366f1;
  cursor: pointer;
  background: rgb(99 102 241 / 6%);
  border: 1.5px dashed rgb(99 102 241 / 35%);
  border-radius: 10px;
  transition: all 0.25s;
  align-items: center;
  justify-content: center;
  gap: 6px;

  &:hover {
    background: rgb(99 102 241 / 12%);
    border-color: #6366f1;
    transform: translateY(-1px);
    box-shadow: 0 2px 12px rgb(99 102 241 / 15%);
  }
}

/* 会话列表 */
.aq-session-list {
  padding: 8px;
  overflow-y: auto;
  flex: 1;

  &::-webkit-scrollbar {
    width: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background: rgb(0 0 0 / 8%);
    border-radius: 2px;
  }
}

/* 会话项 */
.aq-session-item {
  position: relative;
  display: flex;
  padding: 10px 12px;
  margin-bottom: 2px;
  cursor: pointer;
  border-radius: 10px;
  transition: all 0.2s;
  align-items: center;
  gap: 10px;

  &:hover .aq-session-menu {
    opacity: 1;
  }
}

.aq-session-inactive {
  &:hover {
    background: rgb(0 0 0 / 4%);
  }
}

.aq-session-active {
  background: linear-gradient(135deg, rgb(99 102 241 / 10%), rgb(139 92 246 / 8%));
  box-shadow: 0 1px 4px rgb(99 102 241 / 10%);

  .aq-session-icon {
    color: #fff;
    background: linear-gradient(135deg, #6366f1, #8b5cf6);
    box-shadow: 0 2px 6px rgb(99 102 241 / 30%);
  }

  .aq-session-title {
    font-weight: 600;
    color: #4f46e5;
  }

  .aq-session-menu {
    opacity: 0;
  }

  &:hover .aq-session-menu {
    opacity: 1;
  }

  .aq-session-menu--open {
    opacity: 1;
  }
}

.aq-session-icon {
  display: flex;
  width: 32px;
  height: 32px;
  color: #6366f1;
  background: rgb(99 102 241 / 8%);
  border-radius: 8px;
  transition: all 0.2s;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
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

.aq-session-title {
  overflow: hidden;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.4;
  color: #334155;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.aq-session-time {
  margin-top: 2px;
  font-size: 11px;
  color: #94a3b8;
}

/* 重命名输入框 */
.aq-rename-input {
  height: 22px;
  min-width: 0;
  padding: 0 6px;
  font-size: 13px;
  font-weight: 500;
  color: #334155;
  background: rgb(255 255 255 / 90%);
  border: 1.5px solid rgb(99 102 241 / 40%);
  border-radius: 6px;
  outline: none;
  box-shadow: 0 0 0 3px rgb(99 102 241 / 10%);
  flex: 1;
}

/* 更多菜单 */
.aq-session-menu {
  flex-shrink: 0;
  opacity: 0;
  transition: opacity 0.2s;

  &--open {
    opacity: 1;
  }
}

.aq-menu-trigger {
  display: flex;
  width: 28px;
  height: 28px;
  color: #64748b;
  cursor: pointer;
  background: transparent;
  border: none;
  border-radius: 6px;
  transition: all 0.2s;
  align-items: center;
  justify-content: center;

  &:hover {
    color: #334155;
    background: rgb(0 0 0 / 6%);
  }
}

/* 空状态 */
.aq-session-empty {
  display: flex;
  padding: 40px 20px;
  font-size: 13px;
  color: #94a3b8;
  flex-direction: column;
  align-items: center;
}

/* ===== Dark theme overrides ===== */
.aq-sidebar-dark {
  background: rgb(15 23 42 / 60%);
  border-color: rgb(255 255 255 / 6%);
  backdrop-filter: blur(16px) saturate(180%);

  .aq-sidebar-top {
    border-color: rgb(255 255 255 / 4%);
  }

  .aq-new-chat-btn {
    color: #818cf8;
    background: rgb(129 140 248 / 8%);
    border-color: rgb(129 140 248 / 30%);

    &:hover {
      background: rgb(129 140 248 / 15%);
      border-color: #818cf8;
    }
  }

  .aq-session-list::-webkit-scrollbar-thumb {
    background: rgb(255 255 255 / 6%);
  }

  .aq-session-inactive:hover {
    background: rgb(255 255 255 / 4%);
  }

  .aq-session-active {
    background: linear-gradient(135deg, rgb(99 102 241 / 15%), rgb(139 92 246 / 10%));

    .aq-session-icon {
      color: #fff;
      background: linear-gradient(135deg, #6366f1, #8b5cf6);
    }

    .aq-session-title {
      color: #a5b4fc;
    }
  }

  .aq-session-icon {
    color: #818cf8;
    background: rgb(129 140 248 / 10%);
  }

  .aq-pin-icon {
    color: #818cf8;
  }

  .aq-session-title {
    color: #cbd5e1;
  }

  .aq-session-time {
    color: #4b5563;
  }

  .aq-rename-input {
    color: #e2e8f0;
    background: rgb(30 41 59 / 90%);
    border-color: rgb(129 140 248 / 40%);
    box-shadow: 0 0 0 3px rgb(99 102 241 / 12%);
  }

  .aq-menu-trigger {
    color: #94a3b8;

    &:hover {
      color: #e2e8f0;
      background: rgb(255 255 255 / 8%);
    }
  }

  .aq-session-empty {
    color: #4b5563;
  }
}
</style>
