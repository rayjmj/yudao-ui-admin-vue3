<template>
  <div class="ch-panel">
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
        <div class="ch-item__icon">
          <Icon icon="ep:chat-dot-square" :size="14" />
        </div>
        <span class="ch-item__title">{{ conv.title }}</span>
        <button
          class="ch-item__delete"
          @click.stop="handleDelete(conv.id)"
        >
          <Icon icon="ep:close" :size="11" />
        </button>
      </div>

      <!-- 空状态 -->
      <div v-if="!loading && conversationList.length === 0" class="ch-empty">
        {{ t('ai.knowledgeQa.noHistory') }}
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
}>()

const emit = defineEmits<{
  select: [conversationId: any]
}>()

const loading = ref(true)
const conversationList = ref<ChatConversationVO[]>([])

/** 加载会话列表 — 筛选出包含知识库绑定的对话 */
const loadConversations = async () => {
  try {
    loading.value = true
    const allConversations = await ChatConversationApi.getChatConversationMyList()
    // 筛选出有 knowledgeIds 的对话（知识库问答对话）
    conversationList.value = allConversations.filter(
      (conv: ChatConversationVO) => conv.knowledgeIds && conv.knowledgeIds.length > 0
    )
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
  font-weight: 600;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  color: #98a2b3;
}

.ch-list {
  flex: 1;
  overflow-y: auto;
  padding: 0 8px;

  &::-webkit-scrollbar {
    width: 4px;
  }
  &::-webkit-scrollbar-thumb {
    background: #e4e7ec;
    border-radius: 2px;
  }
  &::-webkit-scrollbar-thumb:hover {
    background: #d0d5dd;
  }
}

.ch-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 10px;
  margin-bottom: 2px;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.15s ease;
  position: relative;

  &:hover {
    background: #f9fafb;

    .ch-item__delete {
      opacity: 1;
    }
  }

  &--active {
    background: #f0f0ff;

    .ch-item__icon {
      color: #6366f1;
    }

    .ch-item__title {
      color: #4338ca;
      font-weight: 500;
    }

    &:hover {
      background: #eae9ff;
    }
  }
}

.ch-item__icon {
  flex-shrink: 0;
  color: #98a2b3;
  transition: color 0.15s ease;
}

.ch-item__title {
  flex: 1;
  font-size: 13px;
  color: #344054;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 1.4;
}

.ch-item__delete {
  flex-shrink: 0;
  width: 22px;
  height: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: #98a2b3;
  cursor: pointer;
  opacity: 0;
  transition: all 0.15s ease;

  &:hover {
    background: #fee2e2;
    color: #ef4444;
  }
}

.ch-empty {
  font-size: 12px;
  color: #98a2b3;
  text-align: center;
  padding: 24px 0;
}
</style>
