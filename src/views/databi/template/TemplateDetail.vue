<template>
  <Dialog v-model="dialogVisible" title="模板详情" width="900px">
    <div class="template-detail" v-loading="loading">
      <el-row :gutter="24">
        <!-- 左侧：预览图 -->
        <el-col :span="14">
          <!-- 内置模板：显示渐变封面 -->
          <div
            v-if="isBuiltin && coverBg"
            class="builtin-preview rounded-8px"
            :style="{ background: coverBg }"
          >
            <Icon :icon="coverIcon" :size="72" color="rgba(255,255,255,0.5)" />
            <span class="builtin-preview__name">{{ currentTemplate?.name }}</span>
            <div class="builtin-preview__layout">
              <!-- 仪表盘骨架 -->
              <template v-if="currentTemplate?.category === 'dashboard'">
                <div class="skeleton-row">
                  <div class="skeleton-card small"></div>
                  <div class="skeleton-card wide"></div>
                  <div class="skeleton-card small"></div>
                </div>
                <div class="skeleton-row">
                  <div class="skeleton-card wide"></div>
                  <div class="skeleton-card medium"></div>
                </div>
              </template>
              <!-- 大屏骨架 -->
              <template v-else>
                <div class="skeleton-screen-title"></div>
                <div class="skeleton-row">
                  <div class="skeleton-card wide"></div>
                  <div class="skeleton-card medium"></div>
                </div>
              </template>
            </div>
          </div>
          <!-- 普通模板：显示缩略图 -->
          <el-image
            v-else
            :src="currentTemplate?.thumbnailUrl"
            fit="contain"
            class="w-full rounded-8px"
            :style="{ minHeight: '360px', background: '#f5f7fa' }"
          >
            <template #error>
              <div
                class="w-full flex items-center justify-center bg-gray-100 rounded-8px"
                style="min-height: 360px"
              >
                <Icon icon="ep:picture" :size="64" color="#c0c4cc" />
              </div>
            </template>
          </el-image>
        </el-col>
        <!-- 右侧：详情信息 -->
        <el-col :span="10">
          <h2 class="text-20px font-bold mb-16px">{{ currentTemplate?.name }}</h2>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="分类">
              <el-tag :type="currentTemplate?.category === 'dashboard' ? '' : 'success'">
                {{ currentTemplate?.category === 'dashboard' ? '仪表盘' : '大屏' }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="描述">
              {{ currentTemplate?.description || '暂无描述' }}
            </el-descriptions-item>
            <el-descriptions-item label="标签">
              <div class="flex gap-4px flex-wrap">
                <el-tag
                  v-for="tag in parseTags(currentTemplate?.tags)"
                  :key="tag"
                  size="small"
                  type="info"
                >
                  {{ tag }}
                </el-tag>
                <span v-if="parseTags(currentTemplate?.tags).length === 0" class="text-gray-400">
                  无
                </span>
              </div>
            </el-descriptions-item>
            <el-descriptions-item label="使用次数">
              {{ currentTemplate?.useCount || 0 }}
            </el-descriptions-item>
            <el-descriptions-item label="创建时间" v-if="currentTemplate?.createTime">
              {{ formatDate(currentTemplate?.createTime) }}
            </el-descriptions-item>
            <el-descriptions-item label="类型" v-if="isBuiltin">
              <el-tag type="warning">内置模板</el-tag>
            </el-descriptions-item>
          </el-descriptions>
          <div class="mt-16px" v-if="isBuiltin">
            <el-alert type="info" :closable="false" show-icon>
              <template #title>内置模板提供预设布局，应用后需绑定数据集和图表</template>
            </el-alert>
          </div>
        </el-col>
      </el-row>
    </div>
    <template #footer>
      <el-button @click="dialogVisible = false">关闭</el-button>
      <el-button type="primary" @click="handleApply">应用此模板</el-button>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import { TemplateVO } from '@/api/databi/template'
import { formatDate } from '@/utils/formatTime'

defineOptions({ name: 'DatabiTemplateDetail' })

const emit = defineEmits<{
  apply: [template: TemplateVO]
}>()

const dialogVisible = ref(false)
const loading = ref(false)
const currentTemplate = ref<any>(null)

const isBuiltin = computed(() => currentTemplate.value?.isBuiltin || currentTemplate.value?.id < 0)
const coverBg = computed(() => currentTemplate.value?.coverBg || '')
const coverIcon = computed(() => currentTemplate.value?.icon || 'ep:data-analysis')

const parseTags = (tags?: string): string[] => {
  if (!tags) return []
  try {
    const parsed = JSON.parse(tags)
    return Array.isArray(parsed) ? parsed : [tags]
  } catch {
    return tags.split(',').filter(Boolean)
  }
}

const open = (template: TemplateVO | any) => {
  currentTemplate.value = template
  dialogVisible.value = true
}

const handleApply = () => {
  if (currentTemplate.value) {
    dialogVisible.value = false
    emit('apply', currentTemplate.value)
  }
}

defineExpose({ open })
</script>

<style lang="scss" scoped>
.template-detail {
  min-height: 400px;
}

.builtin-preview {
  min-height: 360px;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 24px;
  position: relative;

  &__name {
    color: rgba(255, 255, 255, 0.9);
    font-size: 18px;
    font-weight: 600;
  }

  &__layout {
    width: 100%;
    max-width: 380px;
    margin-top: 16px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
}

.skeleton-row {
  display: flex;
  gap: 6px;
}

.skeleton-card {
  height: 48px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.2);

  &.small {
    flex: 1;
  }

  &.medium {
    flex: 2;
  }

  &.wide {
    flex: 3;
  }
}

.skeleton-screen-title {
  height: 24px;
  width: 60%;
  margin: 0 auto 4px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.2);
}
</style>
