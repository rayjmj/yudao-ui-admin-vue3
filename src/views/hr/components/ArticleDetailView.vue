<template>
  <div :class="['hr-article-detail', `hr-article-detail--${kind}`]">
    <ContentWrap class="article-detail-wrap" :body-style="{ padding: '16px 20px 24px' }">
      <div v-loading="loading" class="article-loading-host">
        <template v-if="hasContent">
          <div class="article-frame">
            <el-button class="article-back" text type="primary" @click="handleBack">
              <Icon icon="ep:arrow-left" class="mr-4px" />
              {{ t('common.back') }}
            </el-button>

            <header class="article-header">
              <span class="article-kind">{{ kindLabel }}</span>
              <h1 class="article-title">{{ title }}</h1>
              <div class="article-meta">
                <span v-if="createTime" class="meta-chip">
                  <Icon icon="ep:clock" class="meta-chip-icon" />
                  {{ formatTime(createTime, 'yyyy-MM-dd HH:mm') }}
                </span>
                <span v-if="creator" class="meta-chip">
                  <Icon icon="ep:user" class="meta-chip-icon" />
                  {{ creator }}
                </span>
              </div>
            </header>

            <div v-if="summary" class="article-summary-block">
              <span class="article-summary-label">{{ t('hr.news.summary') }}</span>
              <p class="article-summary-text">{{ summary }}</p>
            </div>

            <div class="article-divider" aria-hidden="true"></div>

            <div class="article-body prose" v-html="content"></div>
          </div>
        </template>
        <el-empty v-else-if="!loading" :description="t('exception.noDataTitle')" />
      </div>
    </ContentWrap>
  </div>
</template>

<script lang="ts" setup>
import { formatTime } from '@/utils'

defineOptions({ name: 'HrArticleDetailView' })

const props = defineProps<{
  kind: 'announcement' | 'news'
  loading: boolean
  title?: string
  createTime?: string
  creator?: string
  summary?: string
  content?: string
}>()

const { t } = useI18n()
const router = useRouter()

const kindLabel = computed(() =>
  props.kind === 'announcement' ? t('workplace.notice') : t('workplace.news')
)

const hasContent = computed(
  () => !!(props.title?.trim() && props.content != null && String(props.content).length > 0)
)

function handleBack() {
  if (props.kind === 'announcement') {
    router.push('/hr/announcement/list')
  } else {
    router.push('/hr/news/list')
  }
}
</script>

<style lang="scss" scoped>
.hr-article-detail {
  min-height: 100%;
}

.article-detail-wrap {
  max-width: 920px;
  margin-left: auto;
  margin-right: auto;
}

.article-loading-host {
  min-height: 120px;
}

.article-frame {
  position: relative;
  border-radius: 14px;
  border: 1px solid var(--el-border-color-lighter);
  background: var(--el-bg-color);
  padding: 24px 32px 40px;
  box-shadow:
    0 1px 2px rgba(15, 23, 42, 0.04),
    0 8px 28px rgba(15, 23, 42, 0.06);
}

@media (max-width: 768px) {
  .article-frame {
    padding: 18px 18px 32px;
  }
}

.article-back {
  margin: -4px 0 12px -6px;
  padding-left: 8px !important;
  font-weight: 500;
}

.article-header {
  padding-bottom: 4px;
}

.article-kind {
  display: inline-block;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--el-color-primary);
  background: var(--el-color-primary-light-9);
  padding: 5px 12px;
  border-radius: 8px;
  margin-bottom: 14px;
}

.hr-article-detail--news .article-kind {
  color: #7c3aed;
  background: rgba(139, 92, 246, 0.12);
}

.article-title {
  font-size: clamp(22px, 2.4vw, 30px);
  font-weight: 700;
  color: var(--el-text-color-primary);
  line-height: 1.35;
  letter-spacing: -0.02em;
  margin: 0 0 16px 0;
}

.article-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.meta-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border-radius: 999px;
  font-size: 13px;
  color: var(--el-text-color-secondary);
  background: var(--el-fill-color-light);
  border: 1px solid var(--el-border-color-lighter);
}

.meta-chip-icon {
  font-size: 15px;
  opacity: 0.88;
}

.article-summary-block {
  margin-top: 22px;
  margin-bottom: 4px;
  padding: 18px 20px;
  border-radius: 12px;
  border: 1px solid var(--el-border-color-lighter);
  background: linear-gradient(
    135deg,
    var(--el-fill-color-light) 0%,
    var(--el-bg-color) 48%,
    rgba(99, 102, 241, 0.06) 100%
  );
}

.article-summary-label {
  display: block;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--el-text-color-secondary);
  margin-bottom: 8px;
}

.article-summary-text {
  margin: 0;
  font-size: 15px;
  line-height: 1.7;
  color: var(--el-text-color-regular);
}

.article-divider {
  height: 1px;
  margin: 26px 0 28px;
  background: linear-gradient(
    90deg,
    var(--el-color-primary-light-7) 0%,
    var(--el-border-color-lighter) 35%,
    transparent 100%
  );
  opacity: 0.85;
}

.article-body {
  font-size: 16px;
  line-height: 1.85;
  color: var(--el-text-color-primary);
  max-width: 65ch;

  :deep(img) {
    max-width: 100%;
    height: auto;
    border-radius: 10px;
    box-shadow: 0 4px 20px rgba(15, 23, 42, 0.08);
  }

  :deep(p) {
    margin: 0 0 1em 0;
  }

  :deep(p:last-child) {
    margin-bottom: 0;
  }

  :deep(h1),
  :deep(h2),
  :deep(h3) {
    margin: 1.35em 0 0.55em 0;
    font-weight: 700;
    line-height: 1.35;
    color: var(--el-text-color-primary);
    letter-spacing: -0.01em;
  }

  :deep(h1) {
    font-size: 1.35em;
  }
  :deep(h2) {
    font-size: 1.2em;
  }
  :deep(h3) {
    font-size: 1.08em;
  }

  :deep(ul),
  :deep(ol) {
    margin: 0 0 1em 0;
    padding-left: 1.35em;
  }

  :deep(li) {
    margin-bottom: 0.35em;
  }

  :deep(blockquote) {
    margin: 1.1em 0;
    padding: 14px 18px;
    border-left: 4px solid var(--el-color-primary);
    background: var(--el-fill-color-light);
    border-radius: 0 10px 10px 0;
    color: var(--el-text-color-regular);
  }

  :deep(a) {
    color: var(--el-color-primary);
    text-decoration: none;
    &:hover {
      text-decoration: underline;
    }
  }

  :deep(table) {
    width: 100%;
    border-collapse: collapse;
    margin: 1em 0;
    font-size: 0.94em;
    border-radius: 8px;
    overflow: hidden;
    box-shadow: 0 0 0 1px var(--el-border-color-lighter);
  }

  :deep(th),
  :deep(td) {
    border: 1px solid var(--el-border-color-lighter);
    padding: 10px 14px;
    text-align: left;
  }

  :deep(th) {
    background: var(--el-fill-color-light);
    font-weight: 600;
  }

  :deep(code) {
    padding: 2px 6px;
    border-radius: 4px;
    font-size: 0.9em;
    background: var(--el-fill-color);
  }

  :deep(pre) {
    padding: 14px 16px;
    border-radius: 10px;
    background: var(--el-fill-color-dark);
    overflow-x: auto;
    font-size: 0.88em;
  }
}
</style>
