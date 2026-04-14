<template>
  <div class="qe-container">
    <!-- 未选择知识库 -->
    <template v-if="!hasKnowledge">
      <div class="qe-icon qe-icon--muted">
        <Icon icon="ep:notebook" :size="32" />
      </div>
      <div class="qe-title">
        {{ t('ai.knowledgeQa.emptyNoKnowledge') }}
      </div>
      <div class="qe-desc">
        {{ t('ai.knowledgeQa.emptyNoKnowledgeDesc') }}
      </div>
    </template>

    <!-- 已选知识库，无消息 -->
    <template v-if="hasKnowledge">
      <div class="qe-icon qe-icon--primary">
        <Icon icon="ep:chat-dot-square" :size="32" />
      </div>
      <div class="qe-title">
        {{ t('ai.knowledgeQa.emptyReady') }}
      </div>
      <div class="qe-desc">
        {{ t('ai.knowledgeQa.emptyReadyDesc') }}
      </div>
      <!-- 推荐问题 -->
      <div class="qe-prompts">
        <button
          v-for="item in promptList"
          :key="item.prompt"
          class="qe-prompt-btn"
          @click="emit('onPrompt', item.prompt)"
        >
          <Icon icon="ep:promotion" :size="13" class="qe-prompt-icon" />
          <span>{{ item.prompt }}</span>
        </button>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n()

defineProps<{
  hasKnowledge: boolean
}>()

const emit = defineEmits<{
  'onPrompt': [prompt: string]
}>()

const promptList = computed(() => [
  { prompt: t('ai.knowledgeQa.promptExample1') },
  { prompt: t('ai.knowledgeQa.promptExample2') }
])
</script>

<style lang="scss" scoped>
.qe-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  position: relative;
}

.qe-icon {
  width: 64px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 16px;
  margin-bottom: 16px;

  &--muted {
    background: #f2f4f7;
    color: #d0d5dd;
  }

  &--primary {
    background: #f0f0ff;
    color: #6366f1;
  }
}

.qe-title {
  font-size: 16px;
  font-weight: 600;
  color: #1d2939;
  margin-bottom: 6px;
}

.qe-desc {
  font-size: 13px;
  color: #98a2b3;
  margin-bottom: 24px;
}

.qe-prompts {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: center;
  max-width: 420px;
}

.qe-prompt-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 10px 18px;
  border: 1px solid #e4e7ec;
  border-radius: 12px;
  background: #ffffff;
  color: #344054;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 1px 2px rgba(16, 24, 40, 0.04);

  &:hover {
    border-color: #6366f1;
    color: #6366f1;
    background: #fafaff;
    box-shadow: 0 2px 6px rgba(99, 102, 241, 0.1);
    transform: translateY(-1px);
  }
}

.qe-prompt-icon {
  color: #98a2b3;
  transition: color 0.2s ease;

  .qe-prompt-btn:hover & {
    color: #6366f1;
  }
}
</style>
