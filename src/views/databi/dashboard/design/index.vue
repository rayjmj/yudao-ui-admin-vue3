<template>
  <div class="gv-designer" v-loading="pageLoading" element-loading-background="rgba(255,255,255,0.85)">

    <!-- ══════════ TOP TOOLBAR ══════════ -->
    <header class="gv-toolbar">
      <div class="gv-toolbar__left">
        <button class="gv-toolbar__back" @click="handleBack">
          <Icon icon="ep:arrow-left" :size="16" />
          <span>返回</span>
        </button>
        <div class="gv-toolbar__sep"></div>
        <div class="gv-name" @dblclick="startEditName">
          <Icon icon="ep:data-board" :size="14" class="gv-name__icon" />
          <template v-if="!editingName">
            <span class="gv-name__text" :title="dashboardName">{{ dashboardName }}</span>
            <Icon icon="ep:edit" :size="11" class="gv-name__pencil" />
          </template>
          <el-input v-else v-model="dashboardName" size="small" class="gv-name__input"
            @blur="finishEditName" @keyup.enter="finishEditName" autofocus />
        </div>
        <div class="gv-toolbar__sep"></div>
        <el-tooltip content="撤销 Ctrl+Z" placement="bottom">
          <button class="gv-toolbar__icon-btn" :disabled="undoStack.length <= 1" @click="undo">
            <Icon icon="ep:refresh-left" :size="16" />
          </button>
        </el-tooltip>
        <el-tooltip content="重做 Ctrl+Y" placement="bottom">
          <button class="gv-toolbar__icon-btn" :disabled="redoStack.length === 0" @click="redo">
            <Icon icon="ep:refresh-right" :size="16" />
          </button>
        </el-tooltip>
      </div>

      <div class="gv-toolbar__center">
        <button v-for="tab in leftTabs" :key="tab.key"
          class="gv-toolbar__tab"
          :class="{ 'gv-toolbar__tab--active': leftActiveTab === tab.key }"
          @click="toggleLeftTab(tab.key)">
          <Icon :icon="tab.icon" :size="15" />
          <span>{{ tab.label }}</span>
        </button>
      </div>

      <div class="gv-toolbar__right">
        <el-tooltip content="参考线" placement="bottom">
          <button class="gv-toolbar__icon-btn" :class="{ 'is-active': showGuides }" @click="showGuides = !showGuides">
            <Icon icon="ep:guide" :size="16" />
          </button>
        </el-tooltip>
        <el-tooltip content="网格吸附" placement="bottom">
          <button class="gv-toolbar__icon-btn" :class="{ 'is-active': snapToGrid }" @click="snapToGrid = !snapToGrid">
            <Icon icon="ep:grid" :size="16" />
          </button>
        </el-tooltip>
        <el-tooltip content="移动端布局" placement="bottom">
          <button class="gv-toolbar__icon-btn" @click="mobileDrawerVisible = true">
            <Icon icon="ep:cellphone" :size="16" />
          </button>
        </el-tooltip>
        <div class="gv-toolbar__sep"></div>
        <button class="gv-toolbar__action-btn" @click="handlePreview">
          <Icon icon="ep:view" :size="15" /><span>预览</span>
        </button>
        <button class="gv-toolbar__action-btn" :disabled="saving" @click="handleSave">
          <Icon icon="ep:finished" :size="15" /><span>{{ saving ? '保存中...' : '保存' }}</span>
        </button>
        <button class="gv-toolbar__publish-btn" @click="handlePublish">
          <Icon icon="ep:promotion" :size="15" /><span>发布</span>
        </button>
      </div>
    </header>

    <!-- ══════════ BODY ══════════ -->
    <div class="gv-body">
      <transition name="gv-slide">
        <aside v-if="leftActiveTab" class="gv-left-panel">
          <WidgetLibrary v-if="leftActiveTab === 'widget'" @add-widget="addWidget" />
          <LayerPanel v-else-if="leftActiveTab === 'layer'"
            :widgets="widgets" :selected-id="selectedWidgetId"
            @select="handleSelectWidget" @update-order="handleLayerReorder"
            @toggle-lock="handleToggleLock" @toggle-hide="handleToggleHide" />
          <DatasetFieldPanel v-else-if="leftActiveTab === 'field'"
            :initial-dataset-id="selectedWidgetDatasetId"
            @add-dimension="handleAddFieldToDimension"
            @add-metric="handleAddFieldToMetric"
            @dataset-change="handleDatasetChange" />
        </aside>
      </transition>

      <main class="gv-canvas-wrap" @click.self="handleSelectWidget(null)">
        <DashboardCanvas
          :widgets="widgets" :selected-id="selectedWidgetId"
          :layout-config="layoutConfig" :global-style="globalStyle"
          :show-guides="showGuides" :snap-to-grid="snapToGrid"
          @select="handleSelectWidget" @update-widget="handleUpdateWidget"
          @contextmenu="handleCanvasContextMenu" />
      </main>

      <aside class="gv-right-panel">
        <WidgetConfigPanel v-if="selectedWidget" :widget="selectedWidget"
          @update="handleUpdateWidget" @delete="handleDeleteWidget" />
        <DashboardConfigPanel v-else
          :layout-config="layoutConfig" :global-style="globalStyle"
          :watermark-enabled="watermarkEnabled" :watermark-content="watermarkContent"
          @update:layout-config="handleUpdateLayoutConfig"
          @update:global-style="handleUpdateGlobalStyle"
          @update:watermark-enabled="watermarkEnabled = $event"
          @update:watermark-content="watermarkContent = $event" />
      </aside>
    </div>

    <WidgetContextMenu :visible="ctxVisible" :x="ctxX" :y="ctxY"
      :can-paste="!!clipboard" :is-locked="!!selectedWidget?.config?.locked"
      :is-hidden="!!selectedWidget?.config?.hidden"
      @close="ctxVisible = false" @action="handleCtxAction" />

    <MobileLayoutEditor v-if="mobileDrawerVisible" v-model:visible="mobileDrawerVisible"
      :dashboard-id="dashboardId" :widgets="widgets" />

    <span v-if="hasUnsavedChanges" class="gv-unsaved-dot" title="有未保存的更改"></span>
  </div>
</template>

<script lang="ts" setup>
import { DashboardApi, type DashboardWidgetVO, type DashboardDetailVO } from '@/api/databi/dashboard'
import { getWidgetTypeLabel, getWidgetDefaultGridSize, getWidgetDefaultConfig, isChartWidgetType } from '@/views/databi/components/widgetTypes'
import WidgetLibrary from './WidgetLibrary.vue'
import DashboardCanvas from './DashboardCanvas.vue'
import WidgetConfigPanel from './WidgetConfigPanel.vue'
import DashboardConfigPanel from './DashboardConfigPanel.vue'
import MobileLayoutEditor from './MobileLayoutEditor.vue'
import WidgetContextMenu from './WidgetContextMenu.vue'
import LayerPanel from './LayerPanel.vue'
import DatasetFieldPanel from './DatasetFieldPanel.vue'

defineOptions({ name: 'DatabiDashboardDesign' })

const route = useRoute()
const router = useRouter()
const message = useMessage()
const dashboardId = computed(() => Number(route.query.id))

const dashboardName = ref('未命名仪表盘')
const editingName = ref(false)
const widgets = ref<DashboardWidgetVO[]>([])
const selectedWidgetId = ref<number | null>(null)
const saving = ref(false)
const pageLoading = ref(false)
const mobileDrawerVisible = ref(false)
const hasUnsavedChanges = ref(false)
const showGuides = ref(true)
const snapToGrid = ref(true)

const allLeftTabs = [
  { key: 'widget', label: '组件', icon: 'ep:grid' },
  { key: 'layer',  label: '图层', icon: 'ep:menu' },
  { key: 'field',  label: '字段', icon: 'ep:coin', chartOnly: true }
]
const leftTabs = computed(() =>
  allLeftTabs.filter(t => !t.chartOnly || (selectedWidget.value && isChartWidgetType(selectedWidget.value.widgetType)))
)
const leftActiveTab = ref<string>('widget')
const toggleLeftTab = (key: string) => { leftActiveTab.value = leftActiveTab.value === key ? '' : key }

const globalStyle = ref<Record<string, any>>({})
const layoutConfig = reactive({ cols: 24, rowHeight: 30, gap: 8 })
const watermarkEnabled = ref(false)
const watermarkContent = ref('')

const undoStack = ref<string[]>([])
const redoStack = ref<string[]>([])
const MAX_HISTORY = 50

const pushHistory = () => {
  undoStack.value.push(JSON.stringify(widgets.value))
  if (undoStack.value.length > MAX_HISTORY) undoStack.value.shift()
  redoStack.value = []
  hasUnsavedChanges.value = true
}
const undo = () => {
  if (undoStack.value.length <= 1) return
  redoStack.value.push(undoStack.value.pop()!)
  widgets.value = JSON.parse(undoStack.value[undoStack.value.length - 1])
  selectedWidgetId.value = null
}
const redo = () => {
  if (!redoStack.value.length) return
  const next = redoStack.value.pop()!
  undoStack.value.push(next)
  widgets.value = JSON.parse(next)
  selectedWidgetId.value = null
}

const selectedWidget = computed(() => widgets.value.find(w => w.id === selectedWidgetId.value) ?? null)

watch(selectedWidget, (w) => {
  if (w && isChartWidgetType(w.widgetType)) leftActiveTab.value = 'field'
  else if (!w && leftActiveTab.value === 'field') leftActiveTab.value = 'widget'
})

const loadDashboard = async () => {
  if (!dashboardId.value) return message.error('缺少仪表盘ID')
  pageLoading.value = true
  try {
    const detail: DashboardDetailVO = await DashboardApi.getDashboardDetail(dashboardId.value)
    dashboardName.value = detail.dashboard.name || '未命名仪表盘'
    widgets.value = detail.widgets || []
    if (detail.dashboard.layoutConfig) Object.assign(layoutConfig, detail.dashboard.layoutConfig)
    if (detail.dashboard.globalStyle) globalStyle.value = detail.dashboard.globalStyle
    watermarkEnabled.value = detail.dashboard.watermarkEnabled || false
    watermarkContent.value = detail.dashboard.watermarkContent || ''
    pushHistory()
    hasUnsavedChanges.value = false
  } catch (e: any) { message.error('加载失败: ' + (e.message || '')) }
  finally { pageLoading.value = false }
}

let nextTempId = -1
const addWidget = (widgetType: string, title: string, chartType?: string) => {
  const size = getWidgetDefaultGridSize(widgetType)
  const w: DashboardWidgetVO = {
    id: nextTempId--, dashboardId: dashboardId.value, widgetType,
    title: title || getWidgetTypeLabel(widgetType), gridX: 0, gridY: 0,
    gridW: size.w, gridH: size.h,
    config: { ...getWidgetDefaultConfig(widgetType), ...(chartType ? { chartType } : {}) },
    styleConfig: {}, ordinal: widgets.value.length
  }
  widgets.value.push(w)
  selectedWidgetId.value = w.id!
  pushHistory()
}

const handleSelectWidget = (id: number | null) => { selectedWidgetId.value = id }
const handleUpdateWidget = (updated: Partial<DashboardWidgetVO>) => {
  const idx = widgets.value.findIndex(w => w.id === updated.id)
  if (idx >= 0) { widgets.value[idx] = { ...widgets.value[idx], ...updated }; pushHistory() }
}
const handleDeleteWidget = (id?: number) => {
  const tid = id ?? selectedWidgetId.value
  if (!tid) return
  if (widgets.value.find(w => w.id === tid)?.config?.locked) return message.warning('组件已锁定')
  widgets.value = widgets.value.filter(w => w.id !== tid)
  if (selectedWidgetId.value === tid) selectedWidgetId.value = null
  pushHistory()
}

const handleLayerReorder = (newList: DashboardWidgetVO[]) => { widgets.value = newList; pushHistory() }
const handleToggleLock = (id: number) => {
  const idx = widgets.value.findIndex(w => w.id === id)
  if (idx >= 0) { widgets.value[idx] = { ...widgets.value[idx], config: { ...widgets.value[idx].config, locked: !widgets.value[idx].config?.locked } }; pushHistory() }
}
const handleToggleHide = (id: number) => {
  const idx = widgets.value.findIndex(w => w.id === id)
  if (idx >= 0) { widgets.value[idx] = { ...widgets.value[idx], config: { ...widgets.value[idx].config, hidden: !widgets.value[idx].config?.hidden } }; pushHistory() }
}

const selectedWidgetDatasetId = computed<number | null>(() => selectedWidget.value?.config?.chartConfig?.datasetId ?? null)
const handleAddFieldToDimension = (field: any) => {
  if (!selectedWidget.value) return
  const idx = widgets.value.findIndex(w => w.id === selectedWidget.value!.id)
  if (idx < 0) return
  const cc = { ...(widgets.value[idx].config?.chartConfig || {}) }
  if (!cc.dimensions) cc.dimensions = []
  if (!cc.dimensions.find((d: any) => (d.originName || d.fieldId) === (field.originName || field.id)))
    cc.dimensions.push({ ...field, fieldId: field.id })
  widgets.value[idx] = { ...widgets.value[idx], config: { ...widgets.value[idx].config, chartConfig: cc } }
  pushHistory()
}
const handleAddFieldToMetric = (field: any) => {
  if (!selectedWidget.value) return
  const idx = widgets.value.findIndex(w => w.id === selectedWidget.value!.id)
  if (idx < 0) return
  const cc = { ...(widgets.value[idx].config?.chartConfig || {}) }
  if (!cc.metrics) cc.metrics = []
  if (!cc.metrics.find((m: any) => (m.originName || m.fieldId) === (field.originName || field.id)))
    cc.metrics.push({ ...field, fieldId: field.id, aggregation: field.role === 'metric' ? 'SUM' : undefined })
  widgets.value[idx] = { ...widgets.value[idx], config: { ...widgets.value[idx].config, chartConfig: cc } }
  pushHistory()
}
const handleDatasetChange = (datasetId: number) => {
  if (!selectedWidget.value) return
  const idx = widgets.value.findIndex(w => w.id === selectedWidget.value!.id)
  if (idx < 0) return
  const cc = { ...(widgets.value[idx].config?.chartConfig || {}), datasetId, dimensions: [], metrics: [] }
  widgets.value[idx] = { ...widgets.value[idx], config: { ...widgets.value[idx].config, chartConfig: cc } }
  pushHistory()
}

const clipboard = ref<DashboardWidgetVO | null>(null)
const copyWidget = () => { if (selectedWidget.value) clipboard.value = JSON.parse(JSON.stringify(selectedWidget.value)) }
const pasteWidget = () => {
  if (!clipboard.value) return
  const p: DashboardWidgetVO = { ...clipboard.value, id: nextTempId--, gridX: clipboard.value.gridX + 1, gridY: clipboard.value.gridY + 1, title: (clipboard.value.title || '') + ' 副本', ordinal: widgets.value.length }
  widgets.value.push(p); selectedWidgetId.value = p.id!; pushHistory()
}
const cutWidget = () => { copyWidget(); handleDeleteWidget() }

const ctxVisible = ref(false), ctxX = ref(0), ctxY = ref(0)
const handleCanvasContextMenu = (payload: { widgetId: number; event: MouseEvent }) => {
  selectedWidgetId.value = payload.widgetId
  ctxX.value = payload.event.clientX; ctxY.value = payload.event.clientY; ctxVisible.value = true
}

const moveLayer = (dir: 'top' | 'bottom' | 'up' | 'down') => {
  if (!selectedWidget.value) return
  const idx = widgets.value.findIndex(w => w.id === selectedWidget.value!.id)
  if (idx < 0) return
  const [item] = widgets.value.splice(idx, 1)
  if (dir === 'top') widgets.value.push(item)
  else if (dir === 'bottom') widgets.value.unshift(item)
  else if (dir === 'up' && idx < widgets.value.length) widgets.value.splice(idx + 1, 0, item)
  else if (dir === 'down' && idx > 0) widgets.value.splice(idx - 1, 0, item)
  else widgets.value.splice(idx, 0, item)
  pushHistory()
}
const renameWidget = () => {
  if (!selectedWidget.value) return
  const name = prompt('请输入新名称', selectedWidget.value.title || '')
  if (name !== null) handleUpdateWidget({ id: selectedWidget.value.id, title: name })
}
const handleCtxAction = (type: string) => {
  const map: Record<string, () => void> = {
    copy: copyWidget, paste: pasteWidget, cut: cutWidget,
    delete: () => handleDeleteWidget(),
    lock: () => selectedWidget.value && handleToggleLock(selectedWidget.value.id!),
    hide: () => selectedWidget.value && handleToggleHide(selectedWidget.value.id!),
    rename: renameWidget,
    toTop: () => moveLayer('top'), toBottom: () => moveLayer('bottom'),
    moveUp: () => moveLayer('up'), moveDown: () => moveLayer('down')
  }
  map[type]?.()
}

const handleUpdateLayoutConfig = (data: any) => { Object.assign(layoutConfig, data); hasUnsavedChanges.value = true }
const handleUpdateGlobalStyle = (data: any) => { globalStyle.value = { ...globalStyle.value, ...data }; hasUnsavedChanges.value = true }
const startEditName = () => { editingName.value = true }
const finishEditName = () => { editingName.value = false; if (!dashboardName.value.trim()) dashboardName.value = '未命名仪表盘'; hasUnsavedChanges.value = true }
const handleBack = () => router.push('/databi/develop/dashboard')
const handlePreview = () => window.open(router.resolve({ path: '/databi/dashboard/preview', query: { id: String(dashboardId.value) } }).href, '_blank')

const handleSave = async () => {
  if (saving.value) return
  saving.value = true
  try {
    await DashboardApi.updateDashboard({ id: dashboardId.value, name: dashboardName.value, layoutConfig: { ...layoutConfig }, globalStyle: globalStyle.value, watermarkEnabled: watermarkEnabled.value, watermarkContent: watermarkContent.value })
    await DashboardApi.saveWidgetBatch(dashboardId.value, widgets.value)
    await loadDashboard()
    hasUnsavedChanges.value = false
    message.success('保存成功')
  } catch (e: any) { message.error('保存失败: ' + (e.message || '')) }
  finally { saving.value = false }
}
const handlePublish = async () => {
  try {
    await message.confirm('确认发布仪表盘？')
    await handleSave()
    await DashboardApi.publishDashboard(dashboardId.value)
    message.success('发布成功')
  } catch {}
}

const onKeyDown = (e: KeyboardEvent) => {
  const tag = (e.target as HTMLElement)?.tagName
  if (['INPUT', 'TEXTAREA'].includes(tag) || (e.target as HTMLElement)?.isContentEditable) return
  const ctrl = e.ctrlKey || e.metaKey
  if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); handleDeleteWidget() }
  if (ctrl && e.key === 'z' && !e.shiftKey) { e.preventDefault(); undo() }
  if (ctrl && ((e.key === 'z' && e.shiftKey) || e.key === 'y')) { e.preventDefault(); redo() }
  if (ctrl && e.key === 's') { e.preventDefault(); handleSave() }
  if (ctrl && e.key === 'c') { e.preventDefault(); copyWidget() }
  if (ctrl && e.key === 'v') { e.preventDefault(); pasteWidget() }
  if (ctrl && e.key === 'x') { e.preventDefault(); cutWidget() }
}
const onBeforeUnload = (e: BeforeUnloadEvent) => { if (hasUnsavedChanges.value) { e.preventDefault(); e.returnValue = '' } }
onMounted(() => { loadDashboard(); window.addEventListener('keydown', onKeyDown); window.addEventListener('beforeunload', onBeforeUnload) })
onBeforeUnmount(() => { window.removeEventListener('keydown', onKeyDown); window.removeEventListener('beforeunload', onBeforeUnload) })
</script>

<style lang="scss" scoped>
$toolbar-bg:  #ffffff;
$border:      #e4e7ed;
$border-l:    #dcdfe6;
$text-1:      #1f2329;
$text-2:      #646a73;
$text-3:      #909399;
$primary:     #3370ff;
$primary-h:   #4d7dff;
$panel-bg:    #ffffff;
$canvas-bg:   #f0f2f5;
$toolbar-h:   52px;
$left-w:      240px;
$right-w:     320px;

.gv-designer {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  background: $canvas-bg;
  font-size: 13px;
  color: $text-1;
}

// ── Toolbar ──────────────────────────────────────────────
.gv-toolbar {
  display: flex;
  align-items: center;
  height: $toolbar-h;
  background: $toolbar-bg;
  border-bottom: 1px solid $border;
  padding: 0 12px;
  flex-shrink: 0;
  z-index: 200;
  box-shadow: 0 1px 4px rgba(0,0,0,.06);

  &__left, &__right { display: flex; align-items: center; gap: 4px; flex: 0 0 auto; }
  &__center { flex: 1; display: flex; align-items: center; justify-content: center; gap: 2px; }

  &__sep { width: 1px; height: 28px; background: $border; margin: 0 8px; flex-shrink: 0; }

  &__back {
    display: flex; align-items: center; gap: 5px;
    padding: 5px 10px; border: none; border-radius: 6px;
    background: transparent; color: $text-2; cursor: pointer; font-size: 13px;
    transition: all .15s;
    &:hover { background: #f2f3f5; color: $text-1; }
  }

  &__tab {
    display: flex; align-items: center; gap: 5px;
    padding: 6px 14px; border: 1px solid transparent; border-radius: 6px;
    background: transparent; color: $text-2; cursor: pointer; font-size: 13px;
    transition: all .15s;
    &:hover { color: $primary; background: rgba(51,112,255,.06); }
    &--active { color: $primary; background: rgba(51,112,255,.08); border-color: rgba(51,112,255,.2); }
  }

  &__icon-btn {
    display: flex; align-items: center; justify-content: center;
    width: 32px; height: 32px; border: none; border-radius: 6px;
    background: transparent; color: $text-2; cursor: pointer;
    transition: all .15s;
    &:hover:not(:disabled) { background: #f2f3f5; color: $text-1; }
    &:disabled { opacity: .35; cursor: not-allowed; }
    &.is-active { color: $primary; background: rgba(51,112,255,.08); }
  }

  &__action-btn {
    display: flex; align-items: center; gap: 5px;
    padding: 6px 12px; border: 1px solid $border-l; border-radius: 6px;
    background: #fff; color: $text-1; cursor: pointer; font-size: 13px;
    transition: all .15s;
    &:hover:not(:disabled) { border-color: $primary; color: $primary; background: rgba(51,112,255,.04); }
    &:disabled { opacity: .35; cursor: not-allowed; }
  }

  &__publish-btn {
    display: flex; align-items: center; gap: 5px;
    padding: 6px 16px; border: none; border-radius: 6px;
    background: $primary; color: #fff; cursor: pointer;
    font-size: 13px; font-weight: 600;
    transition: all .15s;
    &:hover { background: $primary-h; }
    &:active { transform: scale(.97); }
  }
}

// ── Name ─────────────────────────────────────────────────
.gv-name {
  display: flex; align-items: center; gap: 6px;
  padding: 5px 10px; border-radius: 6px; cursor: text; max-width: 220px;
  transition: background .15s;
  &:hover { background: #f2f3f5; }
  &__icon { color: $primary; flex-shrink: 0; }
  &__text { font-size: 14px; font-weight: 600; color: $text-1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  &__pencil { color: $text-3; opacity: 0; transition: opacity .15s; .gv-name:hover & { opacity: 1; } }
  &__input {
    width: 160px;
    :deep(.el-input__wrapper) { background: #fff; border: 1px solid $primary; box-shadow: none; }
    :deep(.el-input__inner) { color: $text-1; font-size: 14px; font-weight: 600; }
  }
}

// ── Body ─────────────────────────────────────────────────
.gv-body { display: flex; flex: 1; overflow: hidden; }

.gv-left-panel {
  width: $left-w; flex-shrink: 0;
  background: $panel-bg; border-right: 1px solid $border;
  overflow: hidden; display: flex; flex-direction: column;
}

.gv-canvas-wrap {
  flex: 1; overflow: auto; background: $canvas-bg; position: relative;
}

.gv-right-panel {
  width: $right-w; flex-shrink: 0;
  background: $panel-bg; border-left: 1px solid $border;
  overflow-y: auto;
}

// ── Slide ─────────────────────────────────────────────────
.gv-slide-enter-active, .gv-slide-leave-active { transition: width .2s ease, opacity .18s; overflow: hidden; }
.gv-slide-enter-from, .gv-slide-leave-to { width: 0 !important; opacity: 0; }

// ── Unsaved dot ──────────────────────────────────────────
.gv-unsaved-dot {
  position: fixed; top: 16px; right: 16px;
  width: 8px; height: 8px; border-radius: 50%;
  background: #f59e0b; z-index: 999;
  animation: pulse 2s infinite;
}
@keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: .4; } }
</style>
