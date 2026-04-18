<template>
  <div class="dashboard-view" ref="viewContainerRef">
    <!-- 工具栏 -->
    <div class="toolbar" v-if="!isFullscreen">
      <div class="toolbar-left">
        <el-button link @click="router.back()">
          <Icon icon="ep:arrow-left" class="mr-4px" />返回
        </el-button>
        <span class="text-16px font-bold ml-12px">{{ detail?.dashboard?.name }}</span>
      </div>
      <div class="toolbar-right">
        <el-button @click="toggleFullscreen">
          <Icon icon="ep:full-screen" class="mr-4px" />全屏
        </el-button>
        <ExportButton :targetRef="dashboardContentRef" />
        <el-button @click="shareDialogVisible = true">
          <Icon icon="ep:share" class="mr-4px" />分享
        </el-button>
      </div>
    </div>
    <!-- 退出全屏按钮 -->
    <div class="fullscreen-exit" v-if="isFullscreen" @click="toggleFullscreen">
      <Icon icon="ep:close" :size="20" />
    </div>

    <!-- 全局筛选栏 -->
    <div class="filter-bar" v-if="globalFilters.length > 0">
      <el-form :inline="true" class="-mb-15px">
        <el-form-item
          v-for="filter in globalFilters"
          :key="filter.field"
          :label="filter.label"
        >
          <el-input
            v-if="filter.type === 'input'"
            v-model="filterValues[filter.field]"
            :placeholder="`请输入${filter.label}`"
            clearable
            @change="handleFilterChange"
          />
          <el-select
            v-else-if="filter.type === 'select'"
            v-model="filterValues[filter.field]"
            :placeholder="`请选择${filter.label}`"
            clearable
            @change="handleFilterChange"
          >
            <el-option
              v-for="opt in filter.options"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
          <el-date-picker
            v-else-if="filter.type === 'dateRange'"
            v-model="filterValues[filter.field]"
            type="daterange"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            @change="handleFilterChange"
          />
        </el-form-item>
      </el-form>
    </div>

    <!-- 联动筛选指示条 -->
    <div class="linkage-bar" v-if="hasLinkageFilters">
      <span class="linkage-hint">
        <Icon icon="ep:connection" class="mr-4px" />
        已联动筛选：{{ linkageSummary }}
      </span>
      <el-button link type="primary" size="small" @click="clearLinkageFilters">
        <Icon icon="ep:close" class="mr-4px" />清除联动
      </el-button>
    </div>

    <!-- 仪表盘内容区 -->
    <div class="dashboard-content" ref="dashboardContentRef" v-loading="loading" :style="dashboardBgStyle">
      <el-empty v-if="!loading && !detail" description="仪表盘数据加载失败" />
      <div v-else class="widget-grid" :style="gridStyle">
        <div
          v-for="widget in widgets"
          :key="widget.id"
          class="widget-item"
          :style="{ ...getWidgetStyle(widget), ...widgetDynamicStyle }"
        >
          <div
            v-if="widget.title && widget.widgetType !== 'decoration' && widget.widgetType !== 'decoration-divider' && gs.showTitle !== false"
            class="widget-header"
            :style="{
              fontSize: (gs.titleFontSize || 14) + 'px',
              color: gs.titleColor || '#303133',
              textAlign: gs.titlePosition || 'left'
            }"
          >
            <span class="widget-title">{{ widget.title }}</span>
          </div>
          <div class="widget-body">
            <ChartWidget
              v-if="isChartType(widget.widgetType)"
              :widget="widget"
              :runtime-filters="runtimeFilters"
              @chart-click="handleChartClick"
            />
            <TextWidget v-else-if="widget.widgetType === 'text' || widget.widgetType === 'text-marquee'" :widget="widget" />
            <ImageWidget v-else-if="widget.widgetType === 'image'" :widget="widget" />
            <VideoWidget v-else-if="widget.widgetType === 'video'" :widget="widget" />
            <IframeWidget v-else-if="widget.widgetType === 'iframe'" :widget="widget" />
            <TabWidget v-else-if="widget.widgetType === 'tab'" :widget="widget" />
            <DecorationWidget v-else-if="widget.widgetType === 'decoration' || widget.widgetType === 'decoration-divider'" :widget="widget" />
            <FilterWidget
              v-else-if="widget.widgetType === 'filter'"
              :widget="widget"
              @filter-change="handleInlineFilterChange(widget, $event)"
            />
            <div v-else class="flex items-center justify-center h-full text-gray-400">
              {{ widget.widgetType }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 水印 -->
    <WatermarkLayer
      :enabled="detail?.dashboard?.watermarkEnabled ?? false"
      :content="detail?.dashboard?.watermarkContent"
    />

    <!-- 分享弹窗 -->
    <ShareDialog
      v-if="detail?.dashboard?.id"
      v-model="shareDialogVisible"
      :resourceType="4"
      :resourceId="detail.dashboard.id"
    />
  </div>
</template>

<script lang="ts" setup>
import { DashboardApi, DashboardDetailVO, DashboardWidgetVO } from '@/api/databi/dashboard'
import ChartWidget from '../../dashboard/design/widgets/ChartWidget.vue'
import TextWidget from '../../dashboard/design/widgets/TextWidget.vue'
import ImageWidget from '../../dashboard/design/widgets/ImageWidget.vue'
import VideoWidget from '../../dashboard/design/widgets/VideoWidget.vue'
import IframeWidget from '../../dashboard/design/widgets/IframeWidget.vue'
import TabWidget from '../../dashboard/design/widgets/TabWidget.vue'
import DecorationWidget from '../../dashboard/design/widgets/DecorationWidget.vue'
import FilterWidget from '../../dashboard/design/widgets/FilterWidget.vue'
import WatermarkLayer from '../../components/WatermarkLayer.vue'
import ShareDialog from '../../components/ShareDialog.vue'
import ExportButton from '../../components/ExportButton.vue'

defineOptions({ name: 'DatabiViewerDashboardView' })

const route = useRoute()
const router = useRouter()

const loading = ref(true)
const detail = ref<DashboardDetailVO | null>(null)
const widgets = ref<DashboardWidgetVO[]>([])
const isFullscreen = ref(false)
const shareDialogVisible = ref(false)
const viewContainerRef = ref<HTMLElement>()
const dashboardContentRef = ref<HTMLElement>()

// 全局筛选
const globalFilters = ref<any[]>([])
const filterValues = ref<Record<string, any>>({})

// 联动筛选
const linkageFilters = ref<Record<string, any>>({})
const hasLinkageFilters = computed(() => Object.keys(linkageFilters.value).length > 0)
const linkageSummary = computed(() =>
  Object.entries(linkageFilters.value)
    .map(([_k, v]) => v)
    .join(', ')
)

// 合并所有运行时筛选（全局筛选 + 外部参数 + 联动筛选）
const runtimeFilters = computed(() => ({
  ...filterValues.value,
  ...externalParams.value,
  ...linkageFilters.value
}))

const isChartType = (type: string) =>
  type === 'chart' || type === 'chart-table' || type === 'chart-card' || type === 'chart-map'

// URL 外部参数
const externalParams = computed(() => {
  const params: Record<string, any> = {}
  for (const [key, value] of Object.entries(route.query)) {
    if (key !== 'id') {
      params[key] = value
    }
  }
  return params
})

const gs = computed(() => detail.value?.dashboard?.globalStyle || {})

const dashboardBgStyle = computed(() => {
  const s = gs.value
  const style: Record<string, string> = {}
  if (s.bgType === 'image' && s.bgImage) {
    style.backgroundImage = `url(${s.bgImage})`
    style.backgroundSize = 'cover'
    style.backgroundRepeat = 'no-repeat'
    style.backgroundPosition = 'center'
    style.backgroundColor = s.bgColor || '#f5f7fa'
  } else if (s.bgType === 'gradient') {
    style.background = `linear-gradient(${s.gradientDirection || 'to bottom'}, ${s.gradientFrom || '#f5f7fa'}, ${s.gradientTo || '#ffffff'})`
  } else if (s.bgColor) {
    style.backgroundColor = s.bgColor
  }
  return style
})

const widgetDynamicStyle = computed(() => {
  const s = gs.value
  const style: Record<string, string> = {}
  if (s.chartBgColor) style.backgroundColor = s.chartBgColor
  if (s.chartRadius !== undefined) style.borderRadius = s.chartRadius + 'px'
  if (s.chartBorder && s.chartBorder !== 'none') {
    style.border = `1px ${s.chartBorder} ${s.chartBorderColor || '#e4e7ed'}`
  }
  if (s.shadow === false) style.boxShadow = 'none'
  if (s.borderRadius !== undefined) style.borderRadius = s.borderRadius + 'px'
  return style
})

const gridStyle = computed(() => {
  const layout = detail.value?.dashboard?.layoutConfig
  return {
    display: 'grid',
    gridTemplateColumns: `repeat(${layout?.cols || 24}, 1fr)`,
    gridAutoRows: `${layout?.rowHeight || 30}px`,
    gap: `${layout?.gap || 8}px`,
    padding: '16px'
  }
})

const getWidgetStyle = (widget: DashboardWidgetVO) => ({
  gridColumn: `${widget.gridX + 1} / span ${widget.gridW}`,
  gridRow: `${widget.gridY + 1} / span ${widget.gridH}`
})

/** 加载仪表盘 */
const loadDashboard = async () => {
  const id = Number(route.query.id)
  if (!id) return
  loading.value = true
  try {
    detail.value = await DashboardApi.getDashboardDetail(id)
    widgets.value = detail.value.widgets || []

    // 解析全局筛选配置
    if (detail.value.dashboard.externalParams) {
      try {
        globalFilters.value = Array.isArray(detail.value.dashboard.externalParams)
          ? detail.value.dashboard.externalParams
          : []
      } catch {}
    }

    // 应用外部参数
    for (const [key, value] of Object.entries(externalParams.value)) {
      filterValues.value[key] = value
    }
  } finally {
    loading.value = false
  }
}

/** 图表联动点击处理 */
const handleChartClick = (payload: {
  widgetId: number
  dimensionName: string
  dimensionValue: any
}) => {
  // Push the clicked dimension value as a filter for all other charts
  if (payload.dimensionName && payload.dimensionValue != null) {
    linkageFilters.value = {
      ...linkageFilters.value,
      [payload.dimensionName]: payload.dimensionValue
    }
  }
}

/** 清除联动筛选 */
const clearLinkageFilters = () => {
  linkageFilters.value = {}
}

const handleFilterChange = () => {
  // ChartWidget watches runtimeFilters via prop — no explicit reload needed
}

const handleInlineFilterChange = (_widget: any, value: any) => {
  filterValues.value = { ...filterValues.value, ...value }
}

const toggleFullscreen = () => {
  if (!isFullscreen.value) {
    viewContainerRef.value?.requestFullscreen?.()
    isFullscreen.value = true
  } else {
    document.exitFullscreen?.()
    isFullscreen.value = false
  }
}

const handleFullscreenChange = () => {
  isFullscreen.value = !!document.fullscreenElement
}

onMounted(() => {
  loadDashboard()
  document.addEventListener('fullscreenchange', handleFullscreenChange)
})

onUnmounted(() => {
  document.removeEventListener('fullscreenchange', handleFullscreenChange)
})
</script>

<style lang="scss" scoped>
.dashboard-view {
  position: relative;
  min-height: 100vh;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #fff;
  border-bottom: 1px solid #e4e7ed;

  .toolbar-right {
    display: flex;
    gap: 8px;
  }
}

.fullscreen-exit {
  position: fixed;
  top: 16px;
  right: 16px;
  z-index: 9999;
  cursor: pointer;
  background: rgba(0, 0, 0, 0.5);
  color: #fff;
  border-radius: 50%;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover {
    background: rgba(0, 0, 0, 0.7);
  }
}

.filter-bar {
  padding: 12px 16px;
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
}

.linkage-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 16px;
  background: var(--el-color-primary-light-9);
  border-bottom: 1px solid var(--el-color-primary-light-7);
  font-size: 13px;

  .linkage-hint {
    display: flex;
    align-items: center;
    color: var(--el-color-primary);
  }
}

.dashboard-content {
  min-height: 400px;
  background: #f5f7fa;

  .widget-grid {
    min-height: 400px;
  }

  .widget-item {
    background: #fff;
    border-radius: 8px;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
    overflow: hidden;
    display: flex;
    flex-direction: column;

    .widget-header {
      padding: 8px 12px;
      border-bottom: 1px solid #f0f2f5;
      flex-shrink: 0;
      font-weight: 600;
    }

    .widget-body {
      flex: 1;
      overflow: hidden;
      min-height: 0;
    }
  }
}
</style>
