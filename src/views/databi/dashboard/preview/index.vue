<template>
  <div class="dashboard-preview">
    <!-- 全局筛选栏（修复原来断链的 GlobalFilterBar） -->
    <GlobalFilterBar
      v-if="hasFilters"
      :widgets="filterWidgets"
      :global-filters="linkage.globalFilters.value"
      @filter-change="linkage.onFilterChange"
    />

    <!-- 报表画布（CSS Grid） -->
    <div class="preview-canvas" :style="canvasStyle">
      <div class="preview-grid" :style="gridStyle">
        <template v-for="widget in widgets" :key="widget.id">
          <div
            v-if="!widget.hidden"
            :data-widget-id="widget.id"
            :style="widgetGridStyle(widget)"
            class="preview-widget"
          >
            <component
              :is="getWidgetComponent(widget.type)"
              :widget="widget"
              :global-style="globalStyle"
              :extra-filters="linkage.getMergedFilters(widget.id, widget.chartConfig?.filters || [])"
              @chart-click="onChartClick"
              @filter-change="onFilterChange"
            />
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { DashboardApi } from '@/api/databi/dashboard'
import { useLinkage } from '@/databi-core/composables/useLinkage'
import type { DashboardWidget, DashboardWidgetType, GlobalStyle, LayoutConfig, LinkageEvent, GlobalFilterValue, FilterOperator } from '@/databi-core/types'

// Widget 组件
import ChartWidget from '../design/widgets/ChartWidget.vue'
import FilterWidget from '../design/widgets/FilterWidget.vue'
import TextWidget from '../design/widgets/TextWidget.vue'
import ImageWidget from '../design/widgets/ImageWidget.vue'
import VideoWidget from '../design/widgets/VideoWidget.vue'
import IframeWidget from '../design/widgets/IframeWidget.vue'
import TabWidget from '../design/widgets/TabWidget.vue'
import DecorationWidget from '../design/widgets/DecorationWidget.vue'
import CardWidget from '../design/widgets/CardWidget.vue'
import GlobalFilterBar from './GlobalFilterBar.vue'

const WIDGET_MAP: Record<string, any> = {
  'chart': ChartWidget, 'chart-table': ChartWidget, 'chart-card': ChartWidget, 'chart-map': ChartWidget,
  'filter': FilterWidget, 'filter-input': FilterWidget, 'filter-date': FilterWidget, 'filter-number': FilterWidget,
  'text': TextWidget, 'text-marquee': TextWidget, 'rich-text': TextWidget,
  'image': ImageWidget, 'video': VideoWidget, 'iframe': IframeWidget,
  'tab': TabWidget, 'canvas-board': CardWidget,
  'decoration': DecorationWidget, 'decoration-divider': DecorationWidget
}

function getWidgetComponent(type: string) {
  return WIDGET_MAP[type] || ChartWidget
}

const route = useRoute()
const widgets = ref<DashboardWidget[]>([])
const layoutConfig = ref<LayoutConfig>({ cols: 24, rowHeight: 30, gap: 8 })
const globalStyle = ref<GlobalStyle>({})

const linkage = useLinkage()

const filterWidgets = computed(() => widgets.value.filter(w => w.type.startsWith('filter')))
const hasFilters = computed(() => filterWidgets.value.length > 0)

const canvasStyle = computed(() => ({
  flex: 1,
  overflow: 'auto',
  background: globalStyle.value.chartBgColor || '#f5f6fa'
}))

const gridStyle = computed(() => ({
  display: 'grid',
  gridTemplateColumns: `repeat(${layoutConfig.value.cols}, 1fr)`,
  gridAutoRows: `${layoutConfig.value.rowHeight}px`,
  gap: `${layoutConfig.value.gap}px`,
  padding: `${layoutConfig.value.gap}px`,
  minHeight: '100%'
}))

function widgetGridStyle(w: DashboardWidget) {
  return {
    gridColumn: `${w.grid.x} / span ${w.grid.w}`,
    gridRow: `${w.grid.y} / span ${w.grid.h}`,
    overflow: 'hidden'
  }
}

function onChartClick(payload: { sourceId: string; field: string; value: any }) {
  linkage.onChartClick({ sourceId: payload.sourceId, field: payload.field, value: payload.value }, widgets.value as any)
}

function onFilterChange(filterId: string, filter: GlobalFilterValue | null) {
  linkage.onFilterChange(filterId, filter)
}

onMounted(async () => {
  const id = Number(route.query.id)
  if (!id) return
  try {
    const detail = await DashboardApi.getDashboardDetail(id)
    if (!detail) return
    const d = detail.dashboard || detail
    if (d.layoutConfig) {
      try { Object.assign(layoutConfig.value, JSON.parse(d.layoutConfig)) } catch {}
    }
    if (d.globalStyle) {
      try { globalStyle.value = JSON.parse(d.globalStyle) } catch {}
    }
    // 解析 widgets（复用与 store 相同的转换逻辑）
    widgets.value = (detail.widgets || []).map((vo: any) => {
      let extra = {}, style = {}, chartConfig
      try { extra = JSON.parse(vo.config || '{}') } catch {}
      try {
        const sc = JSON.parse(vo.styleConfig || '{}')
        chartConfig = sc.chartConfig; delete sc.chartConfig; style = sc
      } catch {}
      return {
        id: String(vo.id),
        type: vo.widgetType as DashboardWidgetType,
        title: vo.title || '',
        grid: { x: vo.gridX, y: vo.gridY, w: vo.gridW, h: vo.gridH },
        chartId: vo.chartId, chartConfig, style, extra
      }
    })
  } catch {
    ElMessage.error('加载仪表盘失败')
  }
})
</script>

<style scoped>
.dashboard-preview {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.preview-widget {
  overflow: hidden;
}
</style>
