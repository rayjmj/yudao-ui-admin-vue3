<template>
  <div v-if="content || reviewing" class="review-report">
    <!-- Score indicator -->
    <div v-if="!reviewing && content" class="flex justify-end mb-12px">
      <el-tag :type="scoreType" effect="dark" size="large" round>
        {{ t('crm.contract.ai.overallScore') }}: {{ extractedScore }}/100
      </el-tag>
    </div>

    <!-- Streaming / Complete content -->
    <div class="report-content">
      <MarkdownView v-if="content" :content="content" />
      <div v-else class="flex items-center gap-8px py-40px justify-center">
        <el-icon class="is-loading" :size="18" color="#626aef">
          <Icon icon="ep:loading" />
        </el-icon>
        <span class="text-14px text-gray-500">{{ t('crm.contract.ai.reviewing') }}</span>
      </div>
    </div>

    <!-- Loading indicator during stream -->
    <div v-if="reviewing && content" class="flex items-center gap-6px mt-8px">
      <el-icon class="is-loading" :size="14" color="#909399">
        <Icon icon="ep:loading" />
      </el-icon>
      <span class="text-12px text-gray-400">{{ t('crm.contract.ai.generatingReport') }}</span>
    </div>
  </div>
</template>

<script lang="ts" setup>
import MarkdownView from '@/components/MarkdownView/index.vue'

defineOptions({ name: 'ContractReviewReport' })

const { t } = useI18n()

const props = defineProps<{
  /** SSE streaming accumulated markdown content */
  content: string
  /** Whether the review is in progress */
  reviewing: boolean
}>()

/** Extract score from markdown content */
const extractedScore = computed(() => {
  if (!props.content) return '--'
  // Look for patterns like "综合评分: 85" or "Score: 85"
  const match = props.content.match(/(?:综合评分|Overall\s*Score|评分)[：:\s]*(\d+)/i)
  return match ? match[1] : '--'
})

/** Score tag color */
const scoreType = computed(() => {
  const score = parseInt(extractedScore.value)
  if (isNaN(score)) return 'info'
  if (score >= 80) return 'success'
  if (score >= 60) return 'warning'
  return 'danger'
})
</script>

<style lang="scss" scoped>
.review-report {
  .report-content {
    padding: 16px;
    background: var(--el-fill-color-lighter);
    border-radius: 8px;
    line-height: 1.7;
    font-size: 13px;

    :deep(h2) {
      font-size: 15px;
      font-weight: 600;
      margin: 16px 0 8px;
      padding-bottom: 6px;
      border-bottom: 1px solid var(--el-border-color-lighter);
      &:first-child {
        margin-top: 0;
      }
    }

    :deep(h3) {
      font-size: 14px;
      margin: 12px 0 6px;
    }

    :deep(table) {
      width: 100%;
      border-collapse: collapse;
      margin: 8px 0;
      font-size: 13px;

      th, td {
        border: 1px solid var(--el-border-color);
        padding: 6px 10px;
        text-align: left;
      }
      th {
        background: var(--el-fill-color);
        font-weight: 600;
      }
    }

    :deep(ul), :deep(ol) {
      padding-left: 20px;
      margin: 6px 0;
    }

    :deep(li) {
      margin: 3px 0;
    }

    :deep(blockquote) {
      border-left: 3px solid var(--el-color-warning);
      padding: 8px 12px;
      margin: 8px 0;
      background: var(--el-color-warning-light-9);
      border-radius: 4px;
    }
  }
}
</style>
