<template>
  <div class="qe-container">
    <!-- 未选择知识库 -->
    <template v-if="!hasKnowledge">
      <div class="qe-icon qe-icon--muted">
        <Icon icon="ep:chat-dot-square" :size="36" />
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
        <Icon icon="ep:chat-dot-square" :size="36" />
      </div>
      <div class="qe-title">
        {{ t('ai.knowledgeQa.emptyReady') }}
      </div>
      <div class="qe-desc">
        {{ t('ai.knowledgeQa.emptyReadyDesc') }}
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n()

defineProps<{
  hasKnowledge: boolean
  isDark?: boolean
}>()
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
  padding: 40px 20px;
}

.qe-icon {
  width: 72px;
  height: 72px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 16px;
  margin-bottom: 20px;

  &--muted {
    background: rgb(0 0 0 / 3%);
    color: #cbd5e1;
  }

  &--primary {
    background: linear-gradient(135deg, rgb(99 102 241 / 10%), rgb(139 92 246 / 8%));
    color: #6366f1;
  }
}

.qe-title {
  font-size: 18px;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 8px;
  letter-spacing: -0.3px;
}

.qe-desc {
  font-size: 14px;
  color: #94a3b8;
  margin-bottom: 24px;
  line-height: 1.6;
  text-align: center;
}
</style>
