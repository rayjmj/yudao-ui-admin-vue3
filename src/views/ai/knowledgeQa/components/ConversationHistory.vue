<template>
  <div class="ch-panel" :class="isDark ? 'ch-dark' : ''">
    <div class="ch-header">
      <span class="ch-header__title">
        {{ t('ai.knowledgeQa.history') }}
      </span>
    </div>

    <!-- 会话列表 -->
    <div class="ch-list">
      <div
        v-for="conv in conversationList"
        :key="conv.id"
        class="ch-item"
        :class="{ 'ch-item--active': activeId === conv.id }"
        @click="emit('select', conv.id)"
      >
        <div class="ch-item__icon" :class="{ 'ch-item__icon--active': activeId === conv.id }">
          <Icon icon="ep:chat-dot-square" :size="13" />
        </div>
        <div class="ch-item__info">
          <div class="ch-item__title-row">
            <Icon v-if="conv.pinned" icon="ep:top" class="ch-pin-icon" />
            <!-- 重命名输入框 -->
            <input
              v-if="renamingId === conv.id"
              ref="renameInputRef"
              v-model="renameText"
              class="ch-rename-input"
              @click.stop
              @keydown.enter="confirmRename(conv)"
              @keydown.esc="cancelRename"
              @blur="confirmRename(conv)"
            />
            <span v-else class="ch-item__title">{{ conv.title }}</span>
          </div>
        </div>
        <!-- 更多菜单按钮 -->
        <div class="ch-item__menu" :class="{ 'ch-item__menu--open': menuOpenId === conv.id }" @click.stop>
          <el-dropdown trigger="click" popper-class="app-tool-header-popper" @command="(cmd: string) => handleCommand(cmd, conv)" @visible-change="(v: boolean) => menuOpenId = v ? conv.id : undefined">
            <button class="ch-menu-trigger">
              <Icon icon="ep:more-filled" :size="13" />
            </button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="rename">
                  <Icon icon="ep:edit-pen" class="app-user-dropdown-item__icon" />
                  <span class="app-user-dropdown-item__label">{{ t('ai.knowledgeQa.rename') }}</span>
                </el-dropdown-item>
                <el-dropdown-item command="pin">
                  <Icon :icon="conv.pinned ? 'ep:bottom' : 'ep:top'" class="app-user-dropdown-item__icon" />
                  <span class="app-user-dropdown-item__label">{{ conv.pinned ? t('ai.knowledgeQa.unpin') : t('ai.knowledgeQa.pin') }}</span>
                </el-dropdown-item>
                <el-dropdown-item command="delete" divided class="app-user-dropdown-item--danger">
                  <Icon icon="ep:delete" class="app-user-dropdown-item__icon" />
                  <span class="app-user-dropdown-item__label">{{ t('ai.knowledgeQa.deleteConfirmBtn') }}</span>
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-if="!loading && conversationList.length === 0" class="ch-empty">
        <Icon icon="ep:document" :size="24" class="ch-empty__icon" />
        <span>{{ t('ai.knowledgeQa.noHistory') }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ChatConversationApi, ChatConversationVO } from '@/api/ai/chat/conversation'

const { t } = useI18n()
const message = useMessage()

const props = defineProps<{
  activeId: any
  knowledgeIds: number[]
  isDark?: boolean
}>()

const emit = defineEmits<{
  select: [conversationId: any]
  delete: [conversationId: any]
}>()

const loading = ref(true)
const conversationList = ref<ChatConversationVO[]>([])

// ===== 重命名 =====
const menuOpenId = ref<number | undefined>(undefined)
const renamingId = ref<number | undefined>(undefined)
const renameText = ref('')
const renameReady = ref(false)
const renameInputRef = ref<HTMLInputElement[]>()

const startRename = (conv: ChatConversationVO) => {
  renamingId.value = conv.id
  renameText.value = conv.title || ''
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

const confirmRename = async (conv: ChatConversationVO) => {
  if (renamingId.value !== conv.id) return
  if (!renameReady.value) return // 还没准备好，忽略误触的 blur
  const text = renameText.value.trim()
  if (text && text !== conv.title) {
    try {
      await ChatConversationApi.updateChatConversationMy({ ...conv, title: text })
      await loadConversations()
    } catch {}
  }
  renamingId.value = undefined
}

const cancelRename = () => {
  renamingId.value = undefined
}

// ===== 置顶 =====
const handlePin = async (conv: ChatConversationVO) => {
  try {
    await ChatConversationApi.updateChatConversationMy({
      ...conv,
      pinned: !conv.pinned
    })
    await loadConversations()
  } catch {}
}

// ===== 菜单命令分发 =====
const handleCommand = (command: string, conv: ChatConversationVO) => {
  switch (command) {
    case 'rename':
      startRename(conv)
      break
    case 'pin':
      handlePin(conv)
      break
    case 'delete':
      handleDelete(conv.id)
      break
  }
}

/** 加载会话列表 — 筛选出包含知识库绑定的对话 */
const loadConversations = async () => {
  try {
    loading.value = true
    const allConversations = await ChatConversationApi.getChatConversationMyList()
    // 筛选出有 knowledgeIds 的对话（知识库问答对话）
    const filtered = allConversations.filter(
      (conv: ChatConversationVO) => conv.knowledgeIds && conv.knowledgeIds.length > 0
    )
    // 置顶排序：pinned 在前
    conversationList.value = filtered.sort((a: ChatConversationVO, b: ChatConversationVO) => {
      if (a.pinned && !b.pinned) return -1
      if (!a.pinned && b.pinned) return 1
      return 0
    })
  } finally {
    loading.value = false
  }
}

/** 删除会话 */
const handleDelete = async (id: any) => {
  try {
    await message.confirm(t('ai.knowledgeQa.deleteConfirm'))
    await ChatConversationApi.deleteChatConversationMy(String(id))
    await loadConversations()
    emit('delete', id)
  } catch {}
}

// 监听 knowledgeIds 变化时刷新列表
watch(() => props.knowledgeIds, loadConversations, { deep: true })

onMounted(loadConversations)

// 暴露方法供父组件调用
defineExpose({ loadConversations })
</script>

<style lang="scss" scoped>
.ch-panel {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  overflow: hidden;
  padding-top: 4px;
}

.ch-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px 10px;
}

.ch-header__title {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  color: #64748b;
}

.ch-list {
  flex: 1;
  overflow-y: auto;
  padding: 0 8px;

  &::-webkit-scrollbar {
    width: 4px;
  }
  &::-webkit-scrollbar-thumb {
    background: rgb(0 0 0 / 8%);
    border-radius: 2px;
  }
}

.ch-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 10px;
  margin-bottom: 2px;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;

  &:hover {
    background: rgb(0 0 0 / 3%);

    .ch-item__menu {
      opacity: 1;
    }
  }

  &--active {
    background: linear-gradient(135deg, rgb(99 102 241 / 8%), rgb(139 92 246 / 6%));
    box-shadow: 0 1px 4px rgb(99 102 241 / 8%);

    &:hover {
      background: linear-gradient(135deg, rgb(99 102 241 / 12%), rgb(139 92 246 / 8%));
    }

    .ch-item__title {
      color: #4338ca;
      font-weight: 600;
    }
  }
}

.ch-item__icon {
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  background: rgb(0 0 0 / 4%);
  color: #94a3b8;
  transition: all 0.2s;

  &--active {
    background: linear-gradient(135deg, #6366f1, #8b5cf6);
    color: #fff;
    box-shadow: 0 2px 6px rgb(99 102 241 / 25%);
  }
}

.ch-item__info {
  flex: 1;
  min-width: 0;
}

.ch-item__title-row {
  display: flex;
  align-items: center;
  gap: 4px;
}

.ch-pin-icon {
  flex-shrink: 0;
  font-size: 11px;
  color: #6366f1;
}

.ch-item__title {
  flex: 1;
  font-size: 13px;
  font-weight: 500;
  color: #334155;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 1.4;
  transition: color 0.2s;
}

/* 重命名输入框 */
.ch-rename-input {
  flex: 1;
  min-width: 0;
  height: 22px;
  padding: 0 6px;
  font-size: 13px;
  font-weight: 500;
  color: #334155;
  background: rgb(255 255 255 / 90%);
  border: 1.5px solid rgb(99 102 241 / 40%);
  border-radius: 6px;
  outline: none;
  box-shadow: 0 0 0 3px rgb(99 102 241 / 10%);
}

/* 更多菜单 */
.ch-item__menu {
  flex-shrink: 0;
  opacity: 0;
  transition: opacity 0.2s;

  &--open {
    opacity: 1;
  }
}

.ch-menu-trigger {
  width: 24px;
  height: 24px;
  border-radius: 6px;
  border: none;
  background: transparent;
  color: #64748b;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;

  &:hover {
    background: rgb(0 0 0 / 6%);
    color: #334155;
  }
}

.ch-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 32px 0;
}

.ch-empty__icon {
  color: #cbd5e1;
}

.ch-empty span {
  font-size: 12px;
  color: #94a3b8;
}

/* Dark mode */
.ch-dark {
  .ch-header__title { color: #94a3b8; }
  .ch-item:hover { background: rgb(255 255 255 / 4%); }
  .ch-item--active { background: linear-gradient(135deg, rgb(99 102 241 / 12%), rgb(139 92 246 / 8%)); }
  .ch-item--active:hover { background: linear-gradient(135deg, rgb(99 102 241 / 18%), rgb(139 92 246 / 12%)); }
  .ch-item__title { color: #cbd5e1; }
  .ch-item--active .ch-item__title { color: #a5b4fc; }
  .ch-item__icon { background: rgb(255 255 255 / 6%); color: #94a3b8; }
  .ch-empty__icon { color: #475569; }
  .ch-pin-icon { color: #818cf8; }
  .ch-rename-input {
    color: #e2e8f0;
    background: rgb(30 41 59 / 90%);
    border-color: rgb(129 140 248 / 40%);
    box-shadow: 0 0 0 3px rgb(99 102 241 / 12%);
  }
  .ch-menu-trigger {
    color: #94a3b8;
    &:hover {
      background: rgb(255 255 255 / 8%);
      color: #e2e8f0;
    }
  }
}
</style>
