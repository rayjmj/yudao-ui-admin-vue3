<template>
  <div class="dashboard-designer" @click.self="store.selectedId = null">

    <!-- 顶部工具栏 -->
    <DesignerToolbar
      :name="store.dashboardName"
      :status="store.dashboardStatus"
      :dirty="store.isDirty"
      :saving="store.saving"
      :can-undo="store.canUndo"
      :can-redo="store.canRedo"
      @undo="store.history.undo"
      @redo="store.history.redo"
      @save="store.save"
      @publish="store.publish"
      @update:name="store.dashboardName = $event"
    />

    <div class="designer-body">

      <!-- 左侧：Widget 库 + 图层 + 数据集字段 -->
      <div class="designer-left">
        <el-tabs v-model="leftTab" class="left-tabs">
          <el-tab-pane label="组件" name="library">
            <WidgetLibraryPanel
            @add="handleAddWidget"
            @add-chart="handleAddChart"
          />
          </el-tab-pane>
          <el-tab-pane label="图层" name="layers">
            <LayerPanel
              :widgets="store.widgets"
              :selected-id="store.selectedId"
              @select="store.selectedId = $event"
              @reorder="store.reorderWidgets"
              @lock="(id, v) => store.lockWidget(id, v)"
              @toggle-visibility="store.toggleVisibility"
            />
          </el-tab-pane>
          <el-tab-pane label="字段" name="fields">
            <DatasetFieldPanel
              :selected-widget="store.selectedWidget"
              @update-widget="(patch) => store.selectedId && store.updateWidget(store.selectedId, patch)"
            />
          </el-tab-pane>
        </el-tabs>
      </div>

      <!-- 中间：画布 -->
      <div class="designer-canvas-wrap" ref="canvasWrapRef" @click.self="store.selectedId = null">
        <DashboardCanvas
          :widgets="store.widgets"
          :layout-config="store.layoutConfig"
          :global-style="store.globalStyle"
          :selected-id="store.selectedId"
          :zoom="store.zoom"
          :show-rulers="store.showRulers"
          :show-guides="store.showGuides"
          :snap-to-grid="store.snapToGrid"
          @select="store.selectedId = $event"
          @deselect="store.selectedId = null"
          @move="(id, grid) => store.moveWidget(id, grid)"
          @remove="store.removeWidget"
          @context-menu="handleContextMenu"
        />
      </div>

      <!-- 右侧：属性面板 -->
      <div class="designer-right">
        <!-- 选中了组件时：组件属性 -->
        <PropertyPanel
          v-if="store.selectedWidget"
          :widget="store.selectedWidget"
          :global-style="store.globalStyle"
          @update="(patch) => store.selectedId && store.updateWidget(store.selectedId, patch)"
          @update-style="(patch) => store.selectedId && store.updateWidgetStyle(store.selectedId, patch)"
        />
        <!-- 未选中：画布全局配置 -->
        <CanvasConfigPanel
          v-else
          :layout-config="store.layoutConfig"
          :global-style="store.globalStyle"
          @update-layout="(patch) => Object.assign(store.layoutConfig, patch)"
          @update-style="(patch) => Object.assign(store.globalStyle, patch)"
        />
      </div>
    </div>

    <!-- 右键菜单 -->
    <WidgetContextMenu
      v-model="contextMenu.visible"
      :x="contextMenu.x"
      :y="contextMenu.y"
      :widget="contextMenu.widget"
      @copy="store.copySelected"
      @cut="store.cutSelected"
      @paste="store.pasteFromClipboard"
      @duplicate="store.duplicateWidget(contextMenu.widget?.id!)"
      @delete="store.deleteSelected"
      @lock="(v) => contextMenu.widget && store.lockWidget(contextMenu.widget.id, v)"
      @to-top="() => {/* TODO: bringToFront */}"
      @to-bottom="() => {/* TODO: sendToBack */}"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useDashboardDesigner } from '@/databi-core/store/useDashboardDesigner'
import { useKeyboard } from '@/databi-core/composables/useKeyboard'
import type { DashboardWidgetType, DashboardWidget } from '@/databi-core/types'

import DesignerToolbar from './DesignerToolbar.vue'
import DashboardCanvas from './DashboardCanvas.vue'
import WidgetLibraryPanel from './panels/WidgetLibraryPanel.vue'
import LayerPanel from './panels/LayerPanel.vue'
import DatasetFieldPanel from './panels/DatasetFieldPanel.vue'
import PropertyPanel from './panels/PropertyPanel.vue'
import CanvasConfigPanel from './panels/CanvasConfigPanel.vue'
import WidgetContextMenu from './WidgetContextMenu.vue'

const route = useRoute()
const store = useDashboardDesigner()

const leftTab = ref('library')
const canvasWrapRef = ref<HTMLElement>()

// 右键菜单状态
const contextMenu = reactive({
  visible: false,
  x: 0,
  y: 0,
  widget: null as DashboardWidget | null
})

// 键盘快捷键
useKeyboard({
  onUndo: () => store.history.undo(),
  onRedo: () => store.history.redo(),
  onCopy: store.copySelected,
  onCut: store.cutSelected,
  onPaste: store.pasteFromClipboard,
  onDelete: store.deleteSelected,
  onSave: () => store.save().then(() => ElMessage.success('已保存')),
  onEscape: () => { store.selectedId = null }
})

function handleAddWidget(type: DashboardWidgetType) {
  store.addWidget(type)
}

/** 添加图表：type 固定为 'chart'，chartType 存到 chartConfig */
function handleAddChart(chartType: string) {
  // 判断图表大类
  const tableTypes = ['detail_table', 'pivot_table']
  const mapTypes = ['china_map', 'province_map', 'flow_map', 'bubble_map', 'heat_map']
  const cardTypes = ['metric_card']

  let widgetType: DashboardWidgetType = 'chart'
  if (tableTypes.includes(chartType)) widgetType = 'chart-table'
  else if (mapTypes.includes(chartType)) widgetType = 'chart-map'
  else if (cardTypes.includes(chartType)) widgetType = 'chart-card'

  store.addWidget(widgetType, {
    title: chartType,
    chartConfig: {
      chartType,
      dimensions: [],
      metrics: [],
      filters: [],
      sort: []
    }
  })
}

function handleContextMenu(widget: DashboardWidget, e: MouseEvent) {
  e.preventDefault()
  contextMenu.widget = widget
  contextMenu.x = e.clientX
  contextMenu.y = e.clientY
  contextMenu.visible = true
  store.selectedId = widget.id
}

// 加载仪表盘
onMounted(async () => {
  const id = Number(route.query.id)
  if (!id) return
  try {
    await store.load(id)
  } catch {
    ElMessage.error('加载失败')
  }
})

onUnmounted(() => {
  store.$reset()
})
</script>

<style scoped lang="scss">
.dashboard-designer {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #f0f2f5;
}

.designer-body {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.designer-left {
  width: 240px;
  flex-shrink: 0;
  background: #fff;
  border-right: 1px solid #e8e8e8;
  overflow: hidden;
  display: flex;
  flex-direction: column;

  .left-tabs {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;

    :deep(.el-tabs__content) {
      flex: 1;
      overflow: hidden;
    }

    :deep(.el-tab-pane) {
      height: 100%;
      overflow-y: auto;
    }
  }
}

.designer-canvas-wrap {
  flex: 1;
  overflow: auto;
  position: relative;
  padding: 24px;
}

.designer-right {
  width: 280px;
  flex-shrink: 0;
  background: #fff;
  border-left: 1px solid #e8e8e8;
  overflow-y: auto;
}
</style>
