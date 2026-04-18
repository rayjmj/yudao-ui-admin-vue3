<template>
  <div class="component-toolbox">
    <div v-for="cat in categories" :key="cat.key" class="tb-cat">
      <el-popover
        trigger="click"
        :width="cat.popoverWidth || 420"
        placement="bottom"
        :popper-class="'screen-tb-popover' + (cat.key === 'chart' ? ' screen-tb-popover--chart' : '') + (cat.key === 'decoration' ? ' screen-tb-popover--deco' : '')"
      >
        <template #reference>
          <div class="tb-cat__btn">
            <div class="tb-cat__icon-wrap">
              <Icon :icon="cat.icon" :size="20" />
            </div>
            <span class="tb-cat__label">{{ cat.label }}</span>
          </div>
        </template>
        <!-- 图表类目：左分类 + 右大卡片 -->
        <template v-if="cat.key === 'chart'">
          <div class="chart-picker">
            <div class="chart-picker__nav">
              <div
                v-for="sub in chartSubCategories"
                :key="sub.key"
                class="chart-picker__nav-item"
                :class="{ active: chartActiveTab === sub.key }"
                @click="chartActiveTab = sub.key"
              >{{ sub.name }}</div>
            </div>
            <div class="chart-picker__grid">
              <div class="chart-picker__section-title">{{ chartActiveSubCategory?.name }}</div>
              <div class="chart-picker__items">
                <div
                  v-for="item in chartActiveSubCategory?.types || []"
                  :key="item.value"
                  class="chart-picker__card"
                  @click="handleAddChart(item.value, item.label)"
                >
                  <div class="chart-picker__card-thumb" v-html="getThumb(item.value)"></div>
                  <span class="chart-picker__card-label">{{ item.label }}</span>
                </div>
              </div>
            </div>
          </div>
        </template>
        <!-- 装饰类目：左分类 + 右卡片网格 -->
        <template v-else-if="cat.key === 'decoration'">
          <div class="deco-picker">
            <div class="deco-picker__nav">
              <div
                v-for="sub in decoSubCategories"
                :key="sub.key"
                class="deco-picker__nav-item"
                :class="{ active: decoActiveTab === sub.key }"
                @click="decoActiveTab = sub.key"
              >{{ sub.name }}</div>
            </div>
            <div class="deco-picker__grid">
              <div class="deco-picker__items">
                <div
                  v-for="item in decoActiveItems"
                  :key="item.type + (item.subType || '')"
                  class="tb-card tb-card--dark"
                  @click="handleAdd(item)"
                >
                  <div class="tb-card__icon">
                    <Icon :icon="item.icon" :size="24" />
                  </div>
                  <span class="tb-card__label">{{ item.label }}</span>
                </div>
              </div>
            </div>
          </div>
        </template>
        <!-- 其他类目：大卡片网格 -->
        <template v-else>
          <div class="tb-card-grid">
            <div
              v-for="item in cat.items"
              :key="item.type + (item.subType || '')"
              class="tb-card tb-card--dark"
              @click="handleAdd(item)"
            >
              <div class="tb-card__icon">
                <Icon :icon="item.icon" :size="28" />
              </div>
              <span class="tb-card__label">{{ item.label }}</span>
            </div>
          </div>
        </template>
      </el-popover>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ScreenComponentVO } from '@/api/databi/screen'
import {
  chartCategories, getChartLabel, getThumb
} from '@/views/databi/components/chartTypeData'

defineOptions({ name: 'ScreenComponentToolbox' })

const emit = defineEmits<{
  'add-component': [data: Partial<ScreenComponentVO>]
}>()

interface ToolboxItem {
  type: string
  subType?: string
  label: string
  icon: string
  width: number
  height: number
  config?: Record<string, any>
  styleConfig?: Record<string, any>
}

// ─── 图表子分类 ──────────────────────────────────────────
const chartSubCategories = chartCategories
const chartActiveTab = ref(chartSubCategories[0]?.key || 'column_bar')
const chartActiveSubCategory = computed(
  () => chartSubCategories.find((s) => s.key === chartActiveTab.value)
)

const handleAddChart = (chartType: string, label: string) => {
  emit('add-component', {
    componentType: 'chart',
    title: label || getChartLabel(chartType),
    width: 400,
    height: 300,
    config: { chartType }
  })
}

// ─── 装饰子分类 ──────────────────────────────────────────
const decoActiveTab = ref('border')

interface DecoSubCategory {
  key: string
  name: string
  items: ToolboxItem[]
}

const decoSubCategories: DecoSubCategory[] = [
  {
    key: 'border', name: '边框',
    items: [
      { type: 'decoration', subType: 'board-1', label: '实线边框', icon: 'ep:full-screen', width: 300, height: 200, config: { decorationType: 'board-1' } },
      { type: 'decoration', subType: 'board-2', label: '虚线边框', icon: 'ep:full-screen', width: 300, height: 200, config: { decorationType: 'board-2' } },
      { type: 'decoration', subType: 'board-3', label: '科技角', icon: 'ep:full-screen', width: 300, height: 200, config: { decorationType: 'board-3' } },
      { type: 'decoration', subType: 'board-4', label: '双层框', icon: 'ep:full-screen', width: 300, height: 200, config: { decorationType: 'board-4' } },
      { type: 'decoration', subType: 'board-5', label: '切角框', icon: 'ep:full-screen', width: 300, height: 200, config: { decorationType: 'board-5' } },
      { type: 'decoration', subType: 'board-6', label: '标题框', icon: 'ep:full-screen', width: 300, height: 200, config: { decorationType: 'board-6' } },
      { type: 'decoration', subType: 'board-7', label: '渐变框', icon: 'ep:full-screen', width: 300, height: 200, config: { decorationType: 'board-7' } },
      { type: 'decoration', subType: 'board-8', label: '短角线', icon: 'ep:full-screen', width: 300, height: 200, config: { decorationType: 'board-8' } },
      { type: 'decoration', subType: 'board-9', label: '填充框', icon: 'ep:full-screen', width: 300, height: 200, config: { decorationType: 'board-9' } },
      { type: 'decoration', subType: 'board-10', label: '左右竖线', icon: 'ep:full-screen', width: 300, height: 200, config: { decorationType: 'board-10' } }
    ]
  },
  {
    key: 'animation', name: '动画装饰',
    items: [
      { type: 'decoration', subType: 'deco-1', label: '旋转扫描', icon: 'ep:refresh', width: 200, height: 200, config: { decorationType: 'deco-1' } },
      { type: 'decoration', subType: 'deco-2', label: '呼吸圆点', icon: 'ep:aim', width: 200, height: 200, config: { decorationType: 'deco-2' } },
      { type: 'decoration', subType: 'deco-3', label: '横向流光', icon: 'ep:right', width: 300, height: 40, config: { decorationType: 'deco-3' } },
      { type: 'decoration', subType: 'deco-4', label: '六边形', icon: 'ep:full-screen', width: 200, height: 200, config: { decorationType: 'deco-4' } },
      { type: 'decoration', subType: 'deco-5', label: '雷达', icon: 'ep:aim', width: 200, height: 200, config: { decorationType: 'deco-5' } }
    ]
  },
  {
    key: 'divider', name: '分割线',
    items: [
      { type: 'decoration', subType: 'divider-h', label: '横向分割', icon: 'ep:minus', width: 400, height: 20, config: { decorationType: 'divider-h' } },
      { type: 'decoration', subType: 'divider-v', label: '纵向分割', icon: 'ep:sort', width: 20, height: 300, config: { decorationType: 'divider-v' } }
    ]
  }
]

const decoActiveItems = computed(
  () => decoSubCategories.find((s) => s.key === decoActiveTab.value)?.items || []
)

// ─── 工具栏分类定义 ──────────────────────────────────────
const categories = [
  {
    key: 'chart',
    label: '图表',
    icon: 'ep:pie-chart',
    popoverWidth: 580,
    items: []
  },
  {
    key: 'text',
    label: '文本',
    icon: 'ep:document',
    popoverWidth: 360,
    items: [
      { type: 'text', label: '文本', icon: 'ep:document', width: 200, height: 60 },
      { type: 'text', subType: 'marquee', label: '滚动文字', icon: 'ep:right', width: 400, height: 40, config: { marquee: true, speed: 50 } },
      { type: 'time-clock', label: '时钟', icon: 'ep:clock', width: 260, height: 60, config: { format: 'YYYY-MM-DD HH:mm:ss', showIcon: true } }
    ]
  },
  {
    key: 'media',
    label: '媒体',
    icon: 'ep:picture',
    popoverWidth: 420,
    items: [
      { type: 'image', label: '图片', icon: 'ep:picture', width: 300, height: 200 },
      { type: 'video', label: '视频', icon: 'ep:video-camera', width: 400, height: 260 },
      { type: 'iframe', label: '嵌入网页', icon: 'ep:monitor', width: 400, height: 300 }
    ]
  },
  {
    key: 'shape',
    label: '图形',
    icon: 'ep:magic-stick',
    popoverWidth: 420,
    items: [
      { type: 'shape', subType: 'rect', label: '矩形', icon: 'ep:full-screen', width: 200, height: 150, config: { shapeType: 'rect' } },
      { type: 'shape', subType: 'circle', label: '圆形', icon: 'ep:circle-plus', width: 150, height: 150, config: { shapeType: 'circle' } },
      { type: 'shape', subType: 'triangle', label: '三角形', icon: 'ep:caret-top', width: 150, height: 150, config: { shapeType: 'triangle' } },
      { type: 'shape', subType: 'star', label: '星形', icon: 'ep:star', width: 150, height: 150, config: { shapeType: 'star' } },
      { type: 'icon', label: '图标', icon: 'ep:element-plus', width: 60, height: 60, config: { iconName: 'ep:element-plus' } }
    ]
  },
  {
    key: 'decoration',
    label: '装饰',
    icon: 'ep:crop',
    popoverWidth: 520,
    items: []
  },
  {
    key: 'interact',
    label: '交互',
    icon: 'ep:switch',
    popoverWidth: 300,
    items: [
      { type: 'filter', label: '筛选器', icon: 'ep:filter', width: 200, height: 40 },
      { type: 'tab', label: '标签页', icon: 'ep:files', width: 400, height: 300 }
    ]
  }
]

const handleAdd = (item: ToolboxItem) => {
  emit('add-component', {
    componentType: item.type,
    title: item.label,
    width: item.width,
    height: item.height,
    config: item.config || {},
    styleConfig: item.styleConfig || {}
  })
}
</script>

<style scoped lang="scss">
.component-toolbox {
  display: flex;
  align-items: center;
  gap: 2px;
}

.tb-cat__btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  padding: 4px 14px 6px;
  cursor: pointer;
  border-radius: 6px;
  transition: all 0.2s;

  &:hover {
    background: rgba(255, 255, 255, 0.1);
  }
}

.tb-cat__icon-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  color: rgba(255, 255, 255, 0.65);
  transition: color 0.2s;

  .tb-cat__btn:hover & {
    color: #fff;
  }
}

.tb-cat__label {
  font-size: 11px;
  color: #9a9a9a;
  line-height: 1;
  white-space: nowrap;

  .tb-cat__btn:hover & {
    color: #d0d0d0;
  }
}
</style>

<!-- 深色弹窗全局样式 -->
<style lang="scss">
.screen-tb-popover {
  padding: 12px !important;
  border-radius: 12px !important;
  background: #2a2a3d !important;
  border: 1px solid #3a3a50 !important;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(0, 0, 0, 0.2) !important;

  .el-popper__arrow::before {
    background: #2a2a3d !important;
    border-color: #3a3a50 !important;
  }
}

// ─── 深色大卡片网格 ──────────────────────────────────────
.screen-tb-popover .tb-card-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.screen-tb-popover .tb-card--dark {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 14px 10px;
  cursor: pointer;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid transparent;
  transition: all 0.2s;

  &:hover {
    background: rgba(90, 148, 255, 0.15);
    border-color: rgba(90, 148, 255, 0.3);
    transform: translateY(-1px);
  }

  &:active {
    transform: scale(0.97);
  }

  .tb-card__icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 48px;
    height: 48px;
    color: #8ab4f8;
    background: rgba(90, 148, 255, 0.12);
    border-radius: 10px;
    transition: all 0.2s;
  }

  &:hover .tb-card__icon {
    color: #a8ccff;
    background: rgba(90, 148, 255, 0.2);
  }

  .tb-card__label {
    font-size: 12px;
    color: #c8c8d0;
    font-weight: 500;
  }
}

// ─── 图表选择器（深色版左分类 + 右大卡片） ────────────────
.screen-tb-popover .chart-picker {
  display: flex;
  height: 420px;
}

.screen-tb-popover .chart-picker__nav {
  width: 90px;
  flex-shrink: 0;
  border-right: 1px solid #3a3a50;
  padding-right: 8px;
  overflow-y: auto;
}

.screen-tb-popover .chart-picker__nav-item {
  padding: 10px 12px;
  font-size: 13px;
  color: #a0a0b0;
  cursor: pointer;
  border-radius: 6px;
  margin-bottom: 2px;
  transition: all 0.15s;

  &:hover {
    color: #8ab4f8;
    background: rgba(90, 148, 255, 0.08);
  }

  &.active {
    color: #8ab4f8;
    font-weight: 600;
    background: rgba(90, 148, 255, 0.15);
  }
}

.screen-tb-popover .chart-picker__grid {
  flex: 1;
  padding-left: 12px;
  overflow-y: auto;
}

.screen-tb-popover .chart-picker__section-title {
  font-size: 13px;
  font-weight: 600;
  color: #e0e0e8;
  margin-bottom: 10px;
  padding-left: 4px;
}

.screen-tb-popover .chart-picker__items {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.screen-tb-popover .chart-picker__card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 10px 6px 8px;
  cursor: pointer;
  border-radius: 8px;
  border: 2px solid transparent;
  background: rgba(255, 255, 255, 0.04);
  transition: all 0.2s;

  &:hover {
    background: rgba(90, 148, 255, 0.12);
    border-color: rgba(90, 148, 255, 0.3);
  }

  &:active {
    transform: scale(0.96);
  }
}

.screen-tb-popover .chart-picker__card-thumb {
  width: 80px;
  height: 52px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.06);
  border-radius: 6px;
  overflow: hidden;
  padding: 4px;

  :deep(svg) {
    width: 100%;
    height: 100%;
  }
}

.screen-tb-popover .chart-picker__card-label {
  font-size: 11px;
  color: #b0b0c0;
  text-align: center;
  line-height: 1.2;
}

// ─── 装饰选择器（深色版左分类 + 右网格） ─────────────────
.screen-tb-popover .deco-picker {
  display: flex;
  height: 380px;
}

.screen-tb-popover .deco-picker__nav {
  width: 90px;
  flex-shrink: 0;
  border-right: 1px solid #3a3a50;
  padding-right: 8px;
  overflow-y: auto;
}

.screen-tb-popover .deco-picker__nav-item {
  padding: 10px 12px;
  font-size: 13px;
  color: #a0a0b0;
  cursor: pointer;
  border-radius: 6px;
  margin-bottom: 2px;
  transition: all 0.15s;

  &:hover {
    color: #8ab4f8;
    background: rgba(90, 148, 255, 0.08);
  }

  &.active {
    color: #8ab4f8;
    font-weight: 600;
    background: rgba(90, 148, 255, 0.15);
  }
}

.screen-tb-popover .deco-picker__grid {
  flex: 1;
  padding-left: 12px;
  overflow-y: auto;
}

.screen-tb-popover .deco-picker__items {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

// 弹窗滚动条美化（深色）
.screen-tb-popover .chart-picker__nav,
.screen-tb-popover .chart-picker__grid,
.screen-tb-popover .deco-picker__nav,
.screen-tb-popover .deco-picker__grid {
  &::-webkit-scrollbar {
    width: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.12);
    border-radius: 2px;
  }
}
</style>
