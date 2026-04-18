<template>
  <div class="gv-lib">
    <!-- Search -->
    <div class="gv-lib__search">
      <el-input
        v-model="searchText"
        placeholder="搜索组件..."
        size="small"
        clearable
        prefix-icon="ep:search"
        class="gv-lib__search-input"
      />
    </div>

    <!-- Category tabs -->
    <div class="gv-lib__cats">
      <button
        v-for="cat in visibleCategories"
        :key="cat.key"
        class="gv-lib__cat-btn"
        :class="{ 'gv-lib__cat-btn--active': activeCat === cat.key }"
        @click="activeCat = cat.key"
      >
        <Icon :icon="cat.icon" :size="14" />
        <span>{{ cat.label }}</span>
      </button>
    </div>

    <!-- Scrollable content -->
    <el-scrollbar class="gv-lib__scroll">
      <!-- Chart category: left sub-nav + right grid -->
      <template v-if="activeCat === 'chart'">
        <div class="gv-lib__chart-layout">
          <div class="gv-lib__sub-nav">
            <button
              v-for="sub in chartSubCategories"
              :key="sub.key"
              class="gv-lib__sub-btn"
              :class="{ 'gv-lib__sub-btn--active': activeChartSub === sub.key }"
              @click="activeChartSub = sub.key"
            >{{ sub.name }}</button>
          </div>
          <div class="gv-lib__chart-grid">
            <div
              v-for="item in filteredChartTypes"
              :key="item.value"
              class="gv-lib__chart-card"
              draggable="true"
              :title="item.label"
              @click="handleAddChart(item.value, item.label)"
            >
              <div class="gv-lib__chart-thumb" v-html="getThumb(item.value)"></div>
              <span class="gv-lib__chart-name">{{ item.label }}</span>
            </div>
          </div>
        </div>
      </template>

      <!-- Other categories -->
      <template v-else>
        <div class="gv-lib__section" v-for="group in otherGrouped" :key="group.title">
          <div class="gv-lib__section-title">{{ group.title }}</div>
          <div class="gv-lib__widget-grid">
            <div
              v-for="item in group.items"
              :key="item.type"
              class="gv-lib__widget-card"
              @click="handleAdd(item)"
            >
              <div class="gv-lib__widget-icon">
                <Icon :icon="item.icon" :size="22" />
              </div>
              <span class="gv-lib__widget-name">{{ item.label }}</span>
            </div>
          </div>
        </div>
      </template>
    </el-scrollbar>
  </div>
</template>

<script lang="ts" setup>
import { chartCategories, getThumb } from '@/views/databi/components/chartTypeData'

defineOptions({ name: 'WidgetLibrary' })

const emit = defineEmits<{ 'add-widget': [widgetType: string, title: string, chartType?: string] }>()

const searchText = ref('')
const activeCat = ref('chart')
const activeChartSub = ref(chartCategories[0]?.key || '')

const categories = [
  { key: 'chart',  label: '图表', icon: 'ep:pie-chart' },
  { key: 'query',  label: '筛选', icon: 'ep:filter' },
  { key: 'media',  label: '媒体', icon: 'ep:picture' },
  { key: 'other',  label: '其他', icon: 'ep:more-filled' }
]

const widgetGroups = [
  {
    catKey: 'query',
    title: '查询组件',
    items: [
      { type: 'filter',        label: '下拉筛选',  icon: 'ep:arrow-down' },
      { type: 'filter-input',  label: '输入搜索',  icon: 'ep:search' },
      { type: 'filter-date',   label: '日期筛选',  icon: 'ep:calendar' },
      { type: 'filter-number', label: '数值筛选',  icon: 'ep:sort' }
    ]
  },
  {
    catKey: 'media',
    title: '文字',
    items: [
      { type: 'text',          label: '文本',      icon: 'ep:document-remove' },
      { type: 'rich-text',     label: '富文本',    icon: 'ep:document' }
    ]
  },
  {
    catKey: 'media',
    title: '媒体',
    items: [
      { type: 'image',  label: '图片',    icon: 'ep:picture' },
      { type: 'video',  label: '视频',    icon: 'ep:video-camera' },
      { type: 'iframe', label: '嵌入网页', icon: 'ep:monitor' }
    ]
  },
  {
    catKey: 'other',
    title: '容器',
    items: [
      { type: 'tab', label: '标签页', icon: 'ep:files' }
    ]
  },
  {
    catKey: 'other',
    title: '装饰',
    items: [
      { type: 'decoration',         label: '装饰边框', icon: 'ep:full-screen' },
      { type: 'decoration-divider', label: '分割线',   icon: 'ep:minus' },
      { type: 'canvas-board',       label: '卡片背景', icon: 'ep:postcard' }
    ]
  }
]

const visibleCategories = computed(() => {
  if (!searchText.value) return categories
  return categories
})

const chartSubCategories = chartCategories
const activeSubCat = computed(() => chartSubCategories.find(s => s.key === activeChartSub.value))

const filteredChartTypes = computed(() => {
  const types = activeSubCat.value?.types || []
  if (!searchText.value) return types
  return types.filter(t => t.label.includes(searchText.value))
})

const otherGrouped = computed(() => {
  return widgetGroups
    .filter(g => g.catKey === activeCat.value)
    .map(g => ({
      ...g,
      items: searchText.value
        ? g.items.filter(i => i.label.includes(searchText.value))
        : g.items
    }))
    .filter(g => g.items.length > 0)
})

const chartTypeToWidgetType = (ct: string): string => {
  if (ct === 'detail_table' || ct === 'pivot_table') return 'chart-table'
  if (['china_map', 'province_map', 'flow_map'].includes(ct)) return 'chart-map'
  if (['metric_card', 'gauge', 'liquid_fill', 'progress_bar'].includes(ct)) return 'chart-card'
  return 'chart'
}

const handleAddChart = (chartType: string, label: string) => {
  emit('add-widget', chartTypeToWidgetType(chartType), label, chartType)
}

const handleAdd = (item: { type: string; label: string }) => {
  emit('add-widget', item.type, item.label)
}
</script>

<style lang="scss" scoped>
$bg:       #ffffff;
$bg-hover: #f5f7ff;
$border:   #e4e7ed;
$text-1:   #1f2329;
$text-2:   #646a73;
$text-3:   #909399;
$primary:  #3370ff;

.gv-lib {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: $bg;
}

// Search
.gv-lib__search {
  padding: 10px 10px 0;
}
.gv-lib__search-input {
  :deep(.el-input__wrapper) {
    background: #f5f7fa;
    border: 1px solid $border;
    box-shadow: none;
    border-radius: 6px;
  }
  :deep(.el-input__inner) { color: $text-1; font-size: 12px; }
  :deep(.el-input__prefix) { color: $text-3; }
}

// Category tabs
.gv-lib__cats {
  display: flex;
  gap: 2px;
  padding: 8px 8px 0;
}
.gv-lib__cat-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  flex: 1;
  justify-content: center;
  padding: 5px 4px;
  border: 1px solid transparent;
  border-radius: 6px;
  background: transparent;
  color: $text-2;
  font-size: 11px;
  cursor: pointer;
  transition: all .15s;
  &:hover { color: $primary; background: rgba(51,112,255,.06); }
  &--active {
    color: $primary;
    background: rgba(51,112,255,.08);
    border-color: rgba(51,112,255,.2);
  }
}

.gv-lib__scroll { flex: 1; margin-top: 8px; }

// ── Chart layout ──────────────────────────────────────────────────────────
.gv-lib__chart-layout {
  display: flex;
  height: 100%;
}

.gv-lib__sub-nav {
  width: 72px;
  flex-shrink: 0;
  border-right: 1px solid $border;
  padding: 4px;
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.gv-lib__sub-btn {
  padding: 7px 6px;
  font-size: 11px;
  text-align: center;
  color: $text-2;
  cursor: pointer;
  border-radius: 5px;
  border: none;
  background: transparent;
  transition: all .12s;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  &:hover { color: $primary; background: rgba(51,112,255,.06); }
  &--active { color: $primary; background: rgba(51,112,255,.1); font-weight: 600; }
}

.gv-lib__chart-grid {
  flex: 1;
  padding: 8px;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 6px;
  align-content: start;
}

.gv-lib__chart-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  padding: 8px 4px 7px;
  border-radius: 7px;
  border: 1px solid $border;
  background: #fff;
  cursor: pointer;
  transition: all .15s;
  &:hover {
    background: #f5f7ff;
    border-color: rgba(51,112,255,.3);
    transform: translateY(-1px);
  }
  &:active { transform: scale(.96); }
}
.gv-lib__chart-thumb {
  width: 72px;
  height: 46px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  svg { width: 100%; height: 100%; }
}
.gv-lib__chart-name {
  font-size: 11px;
  color: $text-2;
  text-align: center;
  line-height: 1.2;
}

// ── Other categories ─────────────────────────────────────────────────────
.gv-lib__section { padding: 8px 10px 4px; }
.gv-lib__section-title {
  font-size: 11px;
  color: $text-3;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: .5px;
  margin-bottom: 6px;
}
.gv-lib__widget-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 5px;
}
.gv-lib__widget-card {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 7px;
  border: 1px solid $border;
  background: rgba(255,255,255,.02);
  cursor: pointer;
  transition: all .15s;
  &:hover {
    background: rgba(79,128,255,.1);
    border-color: rgba(79,128,255,.4);
  }
  &:active { transform: scale(.97); }
}
.gv-lib__widget-icon {
  color: $primary;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 8px;
  background: rgba(79,128,255,.12);
  flex-shrink: 0;
}
.gv-lib__widget-name {
  font-size: 12px;
  color: $text-1;
  line-height: 1.3;
}
</style>
