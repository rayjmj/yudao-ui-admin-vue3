<template>
  <div class="dashboard-preview" ref="previewRef" :style="previewStyle" v-loading="pageLoading">
    <WatermarkLayer v-if="dashboard?.watermarkEnabled" :content="dashboard.watermarkContent || ''" :enabled="true" />
    <GlobalFilterBar v-if="filterWidgets.length" :filters="filterWidgets" @filter-change="handleFilterChange" />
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
    <div class="preview-grid" :style="gridStyle">
      <div
        v-for="w in nonFilterWidgets"
        :key="w.id"
        class="preview-widget"
        :style="{ ...getWidgetStyle(w), ...widgetStyle }"
      >
        <div
          v-if="w.title && w.widgetType !== 'decoration' && w.widgetType !== 'decoration-divider' && gs.showTitle !== false"
          class="widget-title"
          :style="{
            fontSize: (gs.titleFontSize || 13) + 'px',
            color: gs.titleColor || '#333',
            textAlign: gs.titlePosition || 'left'
          }"
        >{{ w.title }}</div>
        <div class="widget-body">
          <ChartWidget
            v-if="isChartType(w.widgetType)"
            :widget="w"
            :runtime-filters="mergedFilters"
            @chart-click="handleChartClick"
          />
          <TextWidget v-else-if="w.widgetType === 'text' || w.widgetType === 'text-marquee'" :widget="w" />
          <ImageWidget v-else-if="w.widgetType === 'image'" :widget="w" />
          <VideoWidget v-else-if="w.widgetType === 'video'" :widget="w" />
          <IframeWidget v-else-if="w.widgetType === 'iframe'" :widget="w" />
          <TabWidget v-else-if="w.widgetType === 'tab'" :widget="w" />
          <DecorationWidget v-else-if="w.widgetType === 'decoration' || w.widgetType === 'decoration-divider'" :widget="w" />
          <FilterWidget v-else-if="w.widgetType === 'filter'" :widget="w" @filter-change="handleInlineFilterChange(w, $event)" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { DashboardApi } from '@/api/databi/dashboard'
import WatermarkLayer from '@/views/databi/components/WatermarkLayer.vue'
import GlobalFilterBar from '../design/GlobalFilterBar.vue'
import ChartWidget from '../design/widgets/ChartWidget.vue'
import TextWidget from '../design/widgets/TextWidget.vue'
import ImageWidget from '../design/widgets/ImageWidget.vue'
import VideoWidget from '../design/widgets/VideoWidget.vue'
import IframeWidget from '../design/widgets/IframeWidget.vue'
import TabWidget from '../design/widgets/TabWidget.vue'
import DecorationWidget from '../design/widgets/DecorationWidget.vue'
import FilterWidget from '../design/widgets/FilterWidget.vue'

defineOptions({ name: 'DatabiDashboardPreview' })
const route = useRoute()
const router = useRouter()
const dashboard = ref<any>(null)
const widgets = ref<any[]>([])
const runtimeFilters = ref<any>({})
const linkageFilters = ref<Record<string, any>>({})
const previewRef = ref<HTMLDivElement>()

const hasLinkageFilters = computed(() => Object.keys(linkageFilters.value).length > 0)
const linkageSummary = computed(() =>
  Object.entries(linkageFilters.value)
    .map(([_k, v]) => v)
    .join(', ')
)
const mergedFilters = computed(() => ({
  ...runtimeFilters.value,
  ...linkageFilters.value
}))

const layoutConfig = computed(() => dashboard.value?.layoutConfig || { cols: 24, rowHeight: 30, gap: 8 })
const gridStyle = computed(() => ({
  gridTemplateColumns: `repeat(${layoutConfig.value.cols || 24}, 1fr)`,
  gridAutoRows: `${layoutConfig.value.rowHeight || 30}px`,
  gap: `${layoutConfig.value.gap || 8}px`
}))

const filterWidgets = computed(() => widgets.value.filter(w => w.widgetType === 'filter'))
const nonFilterWidgets = computed(() => widgets.value.filter(w => w.widgetType !== 'filter'))

const gs = computed(() => dashboard.value?.globalStyle || {})

const previewStyle = computed(() => {
  const s = gs.value
  const style: Record<string, string> = {}
  if (s.bgType === 'image' && s.bgImage) {
    style.backgroundImage = `url(${s.bgImage})`
    style.backgroundSize = 'cover'
    style.backgroundRepeat = 'no-repeat'
    style.backgroundPosition = 'center'
    style.backgroundColor = s.bgColor || '#f0f2f5'
  } else if (s.bgType === 'gradient') {
    style.background = `linear-gradient(${s.gradientDirection || 'to bottom'}, ${s.gradientFrom || '#f0f2f5'}, ${s.gradientTo || '#ffffff'})`
  } else if (s.bgColor) {
    style.backgroundColor = s.bgColor
  }
  return style
})

const widgetStyle = computed(() => {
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

const isChartType = (type: string) =>
  type === 'chart' || type === 'chart-table' || type === 'chart-card' || type === 'chart-map'

const getWidgetStyle = (widget: any) => ({
  gridColumn: `${(widget.gridX || 0) + 1} / span ${widget.gridW || 6}`,
  gridRow: `${(widget.gridY || 0) + 1} / span ${widget.gridH || 4}`,
})

const handleFilterChange = (filters: any) => { runtimeFilters.value = filters }
const handleInlineFilterChange = (_widget: any, value: any) => {
  runtimeFilters.value = { ...runtimeFilters.value, ...value }
}

/** 图表联动点击处理 */
const handleChartClick = (payload: {
  widgetId: number
  dimensionName: string
  dimensionValue: any
}) => {
  if (payload.dimensionName && payload.dimensionValue != null) {
    linkageFilters.value = {
      ...linkageFilters.value,
      [payload.dimensionName]: payload.dimensionValue
    }
  }
}

const clearLinkageFilters = () => {
  linkageFilters.value = {}
}

const onKeydown = (e: KeyboardEvent) => { if (e.key === 'Escape') router.back() }

const pageLoading = ref(false)

onMounted(async () => {
  const id = Number(route.query.id)
  if (!id) return
  pageLoading.value = true
  try {
    const detail = await DashboardApi.getDashboardDetail(id)
    dashboard.value = detail.dashboard
    widgets.value = detail.widgets || []
    const params = { ...route.query }; delete params.id
    if (Object.keys(params).length) runtimeFilters.value = params
  } catch (e: any) {
    useMessage().error('加载失败：' + (e?.message || ''))
  } finally {
    pageLoading.value = false
  }
  document.addEventListener('keydown', onKeydown)
})
onUnmounted(() => document.removeEventListener('keydown', onKeydown))
</script>

<style scoped lang="scss">
.dashboard-preview {
  min-height: 100vh;
  background: #f0f2f5;
  padding: 16px;
  position: relative;
}

.linkage-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 12px;
  margin-bottom: 8px;
  background: var(--el-color-primary-light-9);
  border: 1px solid var(--el-color-primary-light-7);
  border-radius: 6px;
  font-size: 13px;

  .linkage-hint {
    display: flex;
    align-items: center;
    color: var(--el-color-primary);
  }
}

.preview-grid {
  display: grid;
  grid-template-columns: repeat(24, 1fr);
  grid-auto-rows: 30px;
  gap: 8px;
}

.preview-widget {
  background: #fff;
  border-radius: 6px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  display: flex;
  flex-direction: column;

  .widget-title {
    padding: 8px 12px;
    font-size: 13px;
    font-weight: 600;
    color: #333;
    border-bottom: 1px solid #f5f5f5;
    flex-shrink: 0;
  }

  .widget-body {
    flex: 1;
    min-height: 0;
    overflow: hidden;
  }
}
</style>
