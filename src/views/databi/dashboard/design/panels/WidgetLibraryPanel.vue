<template>
  <div class="widget-library">
    <el-input v-model="keyword" placeholder="搜索组件..." clearable class="lib-search">
      <template #prefix><el-icon><Search /></el-icon></template>
    </el-input>

    <el-collapse v-model="openCategories" class="lib-collapse">
      <!-- 图表：SVG 缩略图 -->
      <el-collapse-item name="chart" title="图表">
        <div class="lib-grid chart-grid">
          <div
            v-for="item in filteredCharts"
            :key="item.value"
            class="lib-item chart-item"
            :title="item.label"
            @click="addChart(item.value)"
          >
            <div class="chart-thumb" v-html="thumbs[item.value] || defaultThumb" ></div>
            <span class="lib-label">{{ item.label }}</span>
          </div>
        </div>
      </el-collapse-item>

      <!-- 筛选器 -->
      <el-collapse-item name="filter" title="筛选器">
        <div class="lib-grid">
          <div v-for="w in filterWidgets" :key="w.type" class="lib-item" :title="w.label" @click="emit('add', w.type as any)">
            <el-icon :size="22" class="lib-icon" :style="{ color: w.color }"><component :is="w.icon" /></el-icon>
            <span class="lib-label">{{ w.label }}</span>
          </div>
        </div>
      </el-collapse-item>

      <!-- 媒体 -->
      <el-collapse-item name="media" title="媒体">
        <div class="lib-grid">
          <div v-for="w in mediaWidgets" :key="w.type" class="lib-item" :title="w.label" @click="emit('add', w.type as any)">
            <el-icon :size="22" class="lib-icon" :style="{ color: w.color }"><component :is="w.icon" /></el-icon>
            <span class="lib-label">{{ w.label }}</span>
          </div>
        </div>
      </el-collapse-item>

      <!-- 布局 -->
      <el-collapse-item name="layout" title="布局">
        <div class="lib-grid">
          <div v-for="w in layoutWidgets" :key="w.type" class="lib-item" :title="w.label" @click="emit('add', w.type as any)">
            <el-icon :size="22" class="lib-icon" :style="{ color: w.color }"><component :is="w.icon" /></el-icon>
            <span class="lib-label">{{ w.label }}</span>
          </div>
        </div>
      </el-collapse-item>

      <!-- 装饰 -->
      <el-collapse-item name="decoration" title="装饰">
        <div class="lib-grid">
          <div v-for="w in decorationWidgets" :key="w.type" class="lib-item" :title="w.label" @click="emit('add', w.type as any)">
            <el-icon :size="22" class="lib-icon" :style="{ color: w.color }"><component :is="w.icon" /></el-icon>
            <span class="lib-label">{{ w.label }}</span>
          </div>
        </div>
      </el-collapse-item>
    </el-collapse>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  Search, ArrowDown, Calendar, Odometer,
  Document, Right, Edit, Picture, VideoCamera, Monitor,
  Notebook, Files, Aim, Minus
} from '@element-plus/icons-vue'
import { thumbs, chartCategories } from '@/views/databi/components/chartTypeData'
import type { DashboardWidgetType } from '@/databi-core/types'

const emit = defineEmits<{
  add: [type: DashboardWidgetType]
  /** 添加图表类型（传图表子类型，由父组件转成 chart + chartType） */
  addChart: [chartType: string]
}>()

const keyword = ref('')
const openCategories = ref(['chart', 'filter', 'media', 'layout', 'decoration'])

const defaultThumb = `<svg viewBox="0 0 48 36"><rect x="4" y="16" width="8" height="16" rx="1" fill="#5470c6"/><rect x="14" y="8" width="8" height="24" rx="1" fill="#91cc75"/><rect x="24" y="20" width="8" height="12" rx="1" fill="#fac858"/><rect x="34" y="12" width="8" height="20" rx="1" fill="#ee6666"/></svg>`

// 所有图表类型（展平）
const allChartTypes = computed(() =>
  chartCategories.flatMap(cat => cat.types)
)

const filteredCharts = computed(() => {
  if (!keyword.value) return allChartTypes.value
  return allChartTypes.value.filter(t => t.label.includes(keyword.value))
})

// 添加图表：发出 addChart 事件，由父组件处理成 type='chart' + chartType
function addChart(chartType: string) {
  emit('addChart', chartType)
}

// 非图表 widgets（直接导入图标组件，避免字符串无法解析）
const filterWidgets = [
  { type: 'filter',        label: '下拉筛选', icon: ArrowDown,    color: '#409eff' },
  { type: 'filter-input',  label: '输入搜索', icon: Search,       color: '#67c23a' },
  { type: 'filter-date',   label: '日期筛选', icon: Calendar,     color: '#e6a23c' },
  { type: 'filter-number', label: '数值筛选', icon: Odometer,     color: '#f56c6c' },
]

const mediaWidgets = [
  { type: 'text',        label: '文本',    icon: Document,     color: '#606266' },
  { type: 'text-marquee', label: '跑马灯', icon: Right,        color: '#409eff' },
  { type: 'rich-text',  label: '富文本',  icon: Edit,         color: '#67c23a' },
  { type: 'image',      label: '图片',    icon: Picture,      color: '#e6a23c' },
  { type: 'video',      label: '视频',    icon: VideoCamera,  color: '#f56c6c' },
  { type: 'iframe',     label: '嵌入网页', icon: Monitor,     color: '#909399' },
]

const layoutWidgets = [
  { type: 'tab',          label: '标签页',   icon: Notebook, color: '#409eff' },
  { type: 'canvas-board', label: '卡片背景', icon: Files,    color: '#67c23a' },
]

const decorationWidgets = [
  { type: 'decoration',         label: '装饰边框', icon: Aim,   color: '#409eff' },
  { type: 'decoration-divider', label: '分割线',   icon: Minus, color: '#909399' },
]
</script>

<style scoped lang="scss">
.widget-library {
  height: 100%;
  padding: 8px;
  overflow-y: auto;
  box-sizing: border-box;
}

.lib-search {
  margin-bottom: 8px;

  :deep(.el-input__wrapper) { border-radius: 6px; }
}

.lib-collapse {
  border: none;

  :deep(.el-collapse-item__header) {
    height: 32px;
    font-size: 12px;
    font-weight: 600;
    color: #606266;
    background: transparent;
    border: none;
  }

  :deep(.el-collapse-item__wrap) { border: none; }

  :deep(.el-collapse-item__content) { padding-bottom: 4px; }
}

.lib-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 4px;
  padding: 2px 0 6px;
}

.chart-grid {
  grid-template-columns: repeat(3, 1fr);
}

.lib-item {
  display: flex;
  padding: 6px 2px 5px;
  text-align: center;
  cursor: pointer;
  border: 1px solid transparent;
  border-radius: 6px;
  transition: background 0.15s;
  flex-direction: column;
  align-items: center;
  gap: 4px;

  &:hover {
    background: #f0f7ff;
    border-color: #d0e3ff;
  }

  &:active { background: #e0edff; }
}

.chart-item { padding: 4px 2px 3px; }

.chart-thumb {
  width: 44px;
  height: 33px;

  :deep(svg) {
      width: 100%;
      height: 100%;
    }
}

.lib-icon {
  display: flex;
  width: 32px;
  height: 32px;
  background: #f5f7ff;
  border-radius: 6px;
  align-items: center;
  justify-content: center;
}

.lib-label {
  max-width: 56px;
  overflow: hidden;
  font-size: 11px;
  line-height: 1.2;
  color: #606266;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
