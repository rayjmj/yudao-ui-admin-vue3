<template>
  <div class="ks-panel" :class="isDark ? 'ks-dark' : ''">
    <div class="ks-header">
      <span class="ks-header__title">
        {{ t('ai.knowledgeQa.selectKnowledge') }}
      </span>
      <span class="ks-badge" :class="{ 'ks-badge--hidden': modelValue.length === 0 }">
        {{ modelValue.length }}
      </span>
    </div>

    <!-- 知识库列表 -->
    <div class="ks-list">
      <el-skeleton :loading="loading" :rows="3" animated>
        <template #default>
          <div
            v-for="kb in knowledgeList"
            :key="kb.id"
            class="ks-item"
            :class="{ 'ks-item--active': isSelected(kb.id) }"
            @click="toggleKnowledge(kb.id)"
          >
            <div class="ks-item__check">
              <div class="ks-checkbox" :class="{ 'ks-checkbox--checked': isSelected(kb.id) }">
                <Icon v-if="isSelected(kb.id)" icon="ep:check" :size="10" color="#fff" />
              </div>
            </div>
            <div class="ks-item__body">
              <div class="ks-item__icon" :class="{ 'ks-item__icon--active': isSelected(kb.id) }">
                <Icon icon="ep:collection" :size="14" />
              </div>
              <div class="ks-item__info">
                <div class="ks-item__name">{{ kb.name }}</div>
                <div v-if="kb.description" class="ks-item__desc">{{ kb.description }}</div>
              </div>
            </div>
          </div>

          <!-- 空状态 -->
          <div v-if="knowledgeList.length === 0" class="ks-empty">
            <div class="ks-empty__icon">
              <Icon icon="ep:folder-opened" :size="24" />
            </div>
            <span>{{ t('ai.knowledgeQa.noKnowledge') }}</span>
          </div>
        </template>
      </el-skeleton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { KnowledgeApi, KnowledgeVO } from '@/api/ai/knowledge/knowledge'

const { t } = useI18n()

const props = defineProps<{
  modelValue: number[]
  isDark?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: number[]]
}>()

const loading = ref(true)
const knowledgeList = ref<KnowledgeVO[]>([])

/** 判断是否选中 */
const isSelected = (id: number) => {
  return props.modelValue.includes(id)
}

/** 切换选中状态 */
const toggleKnowledge = (id: number) => {
  const newIds = [...props.modelValue]
  const index = newIds.indexOf(id)
  if (index >= 0) {
    newIds.splice(index, 1)
  } else {
    newIds.push(id)
  }
  emit('update:modelValue', newIds)
}

/** 加载知识库列表 */
onMounted(async () => {
  try {
    knowledgeList.value = await KnowledgeApi.getSimpleKnowledgeList()
  } finally {
    loading.value = false
  }
})
</script>

<style lang="scss" scoped>
.ks-panel {
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  max-height: 55%;
  overflow: hidden;
  padding-bottom: 4px;
  margin-bottom: 4px;
  position: relative;

  &::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 16px;
    right: 16px;
    height: 1px;
    background: linear-gradient(90deg, transparent 0%, rgb(0 0 0 / 6%) 20%, rgb(0 0 0 / 6%) 80%, transparent 100%);
  }
}

.ks-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 16px 10px;
}

.ks-header__title {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  color: #64748b;
}

.ks-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 10px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  line-height: 1;
  box-shadow: 0 2px 6px rgb(99 102 241 / 30%);
  transition: all 0.2s;

  &--hidden {
    visibility: hidden;
  }
}

.ks-list {
  flex: 1;
  overflow-y: auto;
  padding: 0 8px 8px;

  &::-webkit-scrollbar {
    width: 4px;
  }
  &::-webkit-scrollbar-thumb {
    background: rgb(0 0 0 / 8%);
    border-radius: 2px;
  }
}

.ks-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px;
  margin-bottom: 2px;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: rgb(0 0 0 / 3%);
  }

  &--active {
    background: linear-gradient(135deg, rgb(99 102 241 / 8%), rgb(139 92 246 / 6%));
    box-shadow: 0 1px 4px rgb(99 102 241 / 8%);

    &:hover {
      background: linear-gradient(135deg, rgb(99 102 241 / 12%), rgb(139 92 246 / 8%));
    }

    .ks-item__name {
      color: #4338ca;
      font-weight: 600;
    }
  }
}

.ks-item__check {
  flex-shrink: 0;
}

.ks-checkbox {
  width: 18px;
  height: 18px;
  border-radius: 5px;
  border: 1.5px solid #d0d5dd;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  background: #fff;

  &--checked {
    background: linear-gradient(135deg, #6366f1, #8b5cf6);
    border-color: transparent;
    box-shadow: 0 2px 6px rgb(99 102 241 / 30%);
  }
}

.ks-item__body {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
  min-width: 0;
}

.ks-item__icon {
  flex-shrink: 0;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  background: rgb(0 0 0 / 4%);
  color: #64748b;
  transition: all 0.2s;

  &--active {
    background: linear-gradient(135deg, #6366f1, #8b5cf6);
    color: #fff;
    box-shadow: 0 2px 6px rgb(99 102 241 / 25%);
  }
}

.ks-item__info {
  flex: 1;
  min-width: 0;
}

.ks-item__name {
  font-size: 13px;
  font-weight: 500;
  color: #334155;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  transition: color 0.2s;
}

.ks-item__desc {
  font-size: 11px;
  color: #94a3b8;
  margin-top: 1px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ks-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 36px 0;
}

.ks-empty__icon {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  background: rgb(0 0 0 / 3%);
  color: #cbd5e1;
}

.ks-empty span {
  font-size: 12px;
  color: #94a3b8;
}

/* Dark mode */
.ks-dark {
  &::after { background: linear-gradient(90deg, transparent 0%, rgb(255 255 255 / 6%) 20%, rgb(255 255 255 / 6%) 80%, transparent 100%); }
  .ks-header__title { color: #94a3b8; }
  .ks-item:hover { background: rgb(255 255 255 / 4%); }
  .ks-item--active { background: linear-gradient(135deg, rgb(99 102 241 / 12%), rgb(139 92 246 / 8%)); }
  .ks-item--active:hover { background: linear-gradient(135deg, rgb(99 102 241 / 18%), rgb(139 92 246 / 12%)); }
  .ks-item__name { color: #cbd5e1; }
  .ks-item--active .ks-item__name { color: #a5b4fc; }
  .ks-item__icon { background: rgb(255 255 255 / 6%); color: #94a3b8; }
  .ks-checkbox { background: #1e293b; border-color: #475569; }
  .ks-empty__icon { background: rgb(255 255 255 / 4%); color: #475569; }
}
</style>
