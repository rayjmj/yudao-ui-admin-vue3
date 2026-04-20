<template>
  <div class="property-panel">
    <div v-if="!widget" class="no-selection">
      <el-icon :size="32"><Pointer /></el-icon>
      <p>点击画布上的组件开始编辑</p>
    </div>

    <template v-else>
      <!-- 组件类型 + 标题 -->
      <div class="panel-header">
        <el-icon><component :is="widgetDef.icon" /></el-icon>
        <el-input
          :model-value="widget.title"
          placeholder="组件标题"
          size="small"
          style="flex:1"
          @update:model-value="emit('update', { title: $event })"
        />
      </div>

      <!-- Tab 切换 -->
      <el-tabs v-model="activeTab" class="prop-tabs">

        <!-- ─── 数据 Tab ─── -->
        <el-tab-pane v-if="hasDrillPanel || hasDataTab" label="数据" name="data">
          <div class="tab-content">
            <!-- 图表类型选择 -->
            <template v-if="isChart">
              <div class="prop-section">
                <div class="section-title">图表类型</div>
                <ChartTypePicker
                  :value="widget.chartConfig?.chartType || 'column'"
                  @change="onChartTypeChange"
                />
              </div>

              <!-- 数据集 -->
              <div class="prop-section">
                <div class="section-title">数据集</div>
                <el-select
                  :model-value="widget.chartConfig?.datasetId"
                  placeholder="选择数据集"
                  style="width:100%"
                  filterable
                  clearable
                  @change="onDatasetChange"
                >
                  <el-option v-for="ds in datasetList" :key="ds.id" :label="ds.name" :value="ds.id" />
                </el-select>
              </div>

              <!-- 维度/指标拖拽配置 -->
              <DimMetricConfig
                v-if="widget.chartConfig?.datasetId"
                :dataset-id="widget.chartConfig.datasetId"
                :chart-type="widget.chartConfig?.chartType"
                :dimensions="widget.chartConfig?.dimensions || []"
                :metrics="widget.chartConfig?.metrics || []"
                :filters="widget.chartConfig?.filters || []"
                @update="onChartConfigChange"
              />
            </template>

            <!-- 非图表：extra 配置 -->
            <ExtraConfigEditor
              v-else
              :widget-type="widget.type"
              :extra="widget.extra"
              @update="emit('update', { extra: $event })"
            />
          </div>
        </el-tab-pane>

        <!-- ─── 样式 Tab ─── -->
        <el-tab-pane label="样式" name="style">
          <div class="tab-content">
            <StyleConfigEditor
              :widget-type="widget.chartConfig?.chartType || widget.type"
              :style-config="widget.style"
              :style-props="widgetDef.styleProps || []"
              :widget="widget"
              @update="emit('updateStyle', $event)"
              @update-extra="(p) => emit('update', { extra: { ...widget.extra, ...p } })"
            />
          </div>
        </el-tab-pane>

        <!-- ─── 联动 Tab ─── -->
        <el-tab-pane v-if="widgetDef.panels.includes('linkage')" label="联动" name="linkage">
          <div class="tab-content">
            <LinkageConfig
              :widget="widget"
              @update="emit('update', $event)"
              @update-style="emit('updateStyle', $event)"
            />
          </div>
        </el-tab-pane>

        <!-- ─── 钻取 Tab ─── -->
        <el-tab-pane v-if="widgetDef.panels.includes('drill')" label="钻取" name="drill">
          <div class="tab-content">
            <DrillConfig
              :widget="widget"
              @update="emit('update', $event)"
              @update-style="emit('updateStyle', $event)"
            />
          </div>
        </el-tab-pane>

        <!-- ─── 高级 Tab ─── -->
        <el-tab-pane v-if="widgetDef.panels.includes('advanced')" label="高级" name="advanced">
          <div class="tab-content">
            <!-- 刷新间隔 -->
            <div class="prop-section">
              <div class="section-title">自动刷新</div>
              <el-radio-group
                :model-value="widget.style.refreshInterval || 0"
                @change="emit('updateStyle', { refreshInterval: $event })"
              >
                <el-radio-button :value="0">关闭</el-radio-button>
                <el-radio-button :value="30">30秒</el-radio-button>
                <el-radio-button :value="60">1分钟</el-radio-button>
                <el-radio-button :value="300">5分钟</el-radio-button>
              </el-radio-group>
            </div>

            <!-- 位置尺寸（精确输入） -->
            <div class="prop-section">
              <div class="section-title">网格位置</div>
              <div class="grid-pos-inputs">
                <el-input-number :model-value="widget.grid.x" :min="1" size="small" placeholder="列" @change="emit('update', { grid: { ...widget.grid, x: $event } })" />
                <el-input-number :model-value="widget.grid.y" :min="1" size="small" placeholder="行" @change="emit('update', { grid: { ...widget.grid, y: $event } })" />
                <el-input-number :model-value="widget.grid.w" :min="1" size="small" placeholder="宽" @change="emit('update', { grid: { ...widget.grid, w: $event } })" />
                <el-input-number :model-value="widget.grid.h" :min="1" size="small" placeholder="高" @change="emit('update', { grid: { ...widget.grid, h: $event } })" />
              </div>
              <div class="grid-pos-labels">列 行 宽 高</div>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { Pointer } from '@element-plus/icons-vue'
import { getWidgetDefOrDefault } from '@/databi-core/registry/WidgetRegistry'
import { isChartWidgetType } from '@/views/databi/components/widgetTypes'
import type { DashboardWidget, StyleConfig, ChartConfig } from '@/databi-core/types'
import { DashboardApi } from '@/api/databi/dashboard'
import ChartTypePicker from './ChartTypePicker.vue'
import DimMetricConfig from './DimMetricConfig.vue'
import ExtraConfigEditor from './ExtraConfigEditor.vue'
import StyleConfigEditor from './StyleConfigEditor.vue'
import LinkageConfig from './LinkageConfig.vue'
import DrillConfig from './DrillConfig.vue'

const props = defineProps<{
  widget: DashboardWidget | null
  globalStyle?: any
}>()

const emit = defineEmits<{
  update: [patch: Partial<DashboardWidget>]
  updateStyle: [patch: Partial<StyleConfig>]
}>()

const activeTab = ref('data')
const datasetList = ref<any[]>([])

const widgetDef = computed(() => getWidgetDefOrDefault(props.widget?.type || 'chart'))
const isChart = computed(() => isChartWidgetType(props.widget?.type || ''))
const hasDataTab = computed(() => widgetDef.value.panels.includes('data'))
const hasDrillPanel = computed(() => widgetDef.value.panels.includes('drill'))

onMounted(async () => {
  try {
    const res = await DashboardApi.getDashboardPage({ pageSize: 100 })
    // 暂用 dashboard list 代替，实际应用 dataset API
  } catch {}
})

function onChartTypeChange(chartType: string) {
  emit('update', {
    chartConfig: { ...(props.widget?.chartConfig || { dimensions: [], metrics: [], filters: [], sort: [] }), chartType }
  })
}

function onDatasetChange(datasetId: number) {
  emit('update', {
    chartConfig: { ...(props.widget?.chartConfig || { chartType: 'column', dimensions: [], metrics: [], filters: [], sort: [] }), datasetId }
  })
}

function onChartConfigChange(patch: Partial<ChartConfig>) {
  emit('update', {
    chartConfig: { ...(props.widget?.chartConfig || { chartType: 'column', dimensions: [], metrics: [], filters: [], sort: [] }), ...patch }
  })
}
</script>

<style scoped lang="scss">
.property-panel {
  display: flex;
  height: 100%;
  flex-direction: column;
}

.no-selection {
  display: flex;
  font-size: 13px;
  color: #c0c4cc;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

.panel-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px;
  border-bottom: 1px solid #ebeef5;
  flex-shrink: 0;
}

.prop-tabs {
  display: flex;
  overflow: hidden;
  flex: 1;
  flex-direction: column;

  :deep(.el-tabs__header) {
      padding: 0 8px;
      margin: 0;
      flex-shrink: 0;
    }
  
    :deep(.el-tabs__content) {
      flex: 1;
      overflow: hidden;
    }
  
    :deep(.el-tab-pane) {
      height: 100%;
      overflow-y: auto;
    }
}

.tab-content {
  padding: 12px;
}

.prop-section {
  margin-bottom: 16px;
}

.section-title {
  margin-bottom: 8px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.5px;
  color: #909399;
  text-transform: uppercase;
}

.grid-pos-inputs {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr 1fr;
  gap: 4px;
}

.grid-pos-labels {
  display: grid;
  margin-top: 2px;
  font-size: 10px;
  color: #c0c4cc;
  text-align: center;
  grid-template-columns: 1fr 1fr 1fr 1fr;
  gap: 4px;
}
</style>
