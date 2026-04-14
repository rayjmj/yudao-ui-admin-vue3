<template>
  <div class="ks-panel">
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
              <div class="ks-item__icon">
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
            <Icon icon="ep:folder-opened" :size="28" />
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

  // 底部分割线：渐变淡出，更精致
  &::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 16px;
    right: 16px;
    height: 1px;
    background: linear-gradient(90deg, transparent 0%, #e4e7ec 20%, #e4e7ec 80%, transparent 100%);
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
  font-weight: 600;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  color: #98a2b3;
}

.ks-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 9px;
  background: #6366f1;
  color: #fff;
  font-size: 11px;
  font-weight: 600;
  line-height: 1;
  transition: opacity 0.15s ease;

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
    background: #e4e7ec;
    border-radius: 2px;
  }
  &::-webkit-scrollbar-thumb:hover {
    background: #d0d5dd;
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
  transition: all 0.15s ease;

  &:hover {
    background: #f9fafb;
  }

  &--active {
    background: #f0f0ff;

    &:hover {
      background: #eae9ff;
    }

    .ks-item__icon {
      color: #6366f1;
    }

    .ks-item__name {
      color: #4338ca;
    }
  }
}

.ks-item__check {
  flex-shrink: 0;
}

.ks-checkbox {
  width: 16px;
  height: 16px;
  border-radius: 4px;
  border: 1.5px solid #d0d5dd;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s ease;
  background: #fff;

  &--checked {
    background: #6366f1;
    border-color: #6366f1;
  }
}

.ks-item__body {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  min-width: 0;
}

.ks-item__icon {
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 7px;
  background: #f2f4f7;
  color: #667085;
  transition: all 0.15s ease;
}

.ks-item__info {
  flex: 1;
  min-width: 0;
}

.ks-item__name {
  font-size: 13px;
  font-weight: 500;
  color: #344054;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ks-item__desc {
  font-size: 12px;
  color: #98a2b3;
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
  gap: 8px;
  padding: 30px 0;
  color: #d0d5dd;

  span {
    font-size: 12px;
    color: #98a2b3;
  }
}
</style>
