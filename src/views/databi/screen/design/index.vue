<template>
  <div class="gv-screen-designer">

    <!-- ══════════ TOP TOOLBAR ══════════ -->
    <header class="gv-toolbar">
      <!-- Left -->
      <div class="gv-toolbar__left">
        <button class="gv-toolbar__back" @click="handleBack">
          <Icon icon="ep:arrow-left" :size="16" />
          <span>返回</span>
        </button>
        <div class="gv-toolbar__sep"></div>
        <div class="gv-screen-name" @dblclick="startEditName">
          <Icon icon="ep:monitor" :size="14" class="gv-screen-name__icon" />
          <template v-if="!editingName">
            <span class="gv-screen-name__text" :title="screenData.name">{{ screenData.name || '未命名大屏' }}</span>
            <Icon icon="ep:edit" :size="11" class="gv-screen-name__pencil" />
          </template>
          <el-input
            v-else v-model="screenData.name" size="small" class="gv-screen-name__input"
            @blur="finishEditName" @keyup.enter="finishEditName" autofocus
          />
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

      <!-- Center: tab switcher -->
      <div class="gv-toolbar__center">
        <button
          v-for="tab in leftTabs" :key="tab.key"
          class="gv-toolbar__tab"
          :class="{ 'gv-toolbar__tab--active': leftActiveTab === tab.key }"
          @click="toggleLeftTab(tab.key)"
        >
          <Icon :icon="tab.icon" :size="15" />
          <span>{{ tab.label }}</span>
        </button>
      </div>

      <!-- Right -->
      <div class="gv-toolbar__right">
        <span class="gv-toolbar__info">{{ screenData.canvasWidth }} × {{ screenData.canvasHeight }}</span>
        <span class="gv-toolbar__info">{{ Math.round(zoom * 100) }}%</span>
        <el-tooltip content="画布设置" placement="bottom">
          <button class="gv-toolbar__icon-btn" @click="canvasConfigVisible = true">
            <Icon icon="ep:setting" :size="16" />
          </button>
        </el-tooltip>
        <div class="gv-toolbar__sep"></div>
        <button class="gv-toolbar__action-btn" @click="handlePreview">
          <Icon icon="ep:view" :size="15" />
          <span>预览</span>
        </button>
        <button class="gv-toolbar__action-btn" :disabled="saving" @click="handleSave">
          <Icon icon="ep:finished" :size="15" />
          <span>{{ saving ? '保存中...' : '保存' }}</span>
        </button>
        <button class="gv-toolbar__publish-btn" @click="handlePublish" v-hasPermi="['databi:screen:update']">
          <Icon icon="ep:promotion" :size="15" />
          <span>发布</span>
        </button>
        <!-- 发布状态徽章 -->
        <span v-if="screenData.status === 'published'" class="gv-toolbar__status-badge">已发布</span>
      </div>
    </header>

    <!-- ══════════ BODY ══════════ -->
    <div class="gv-body">

      <!-- Left panel -->
      <transition name="gv-slide">
        <aside v-if="leftActiveTab" class="gv-left-panel">
          <!-- 组件库 -->
          <div v-if="leftActiveTab === 'component'" class="gv-left-panel__inner">
            <ComponentToolbox @add-component="handleAddComponent" />
          </div>
          <!-- 图层 -->
          <div v-else-if="leftActiveTab === 'layer'" class="gv-left-panel__inner">
            <LayerPanel
              :components="components"
              :selected-id="selectedComponentId"
              @select="handleSelectComponent"
              @swap-z-index="handleSwapZIndex"
              @toggle-visible="handleToggleVisible"
              @toggle-lock="handleToggleLock"
              @delete="handleDeleteComponent"
            />
          </div>
        </aside>
      </transition>

      <!-- Canvas area -->
      <main class="gv-canvas-area">
        <!-- 多选对齐工具栏 -->
        <transition name="gv-fade">
          <div v-if="selectedComponentIds.length >= 2" class="gv-align-bar">
            <AlignToolbar
              :selected-components="selectedComponentsList"
              @align="handleAlign"
            />
          </div>
        </transition>

        <ScreenCanvas
          ref="canvasRef"
          :screen-data="screenData"
          :components="components"
          :selected-id="selectedComponentId"
          :selected-ids="selectedComponentIds"
          :zoom="zoom"
          @select="handleSelectComponent"
          @multi-select="handleMultiSelect"
          @update-component="handleUpdateComponent"
          @zoom-change="handleZoomChange"
          @contextmenu="handleContextMenu"
        />

        <!-- 右键菜单 -->
        <ScreenContextMenu
          :visible="ctxVisible"
          :x="ctxX"
          :y="ctxY"
          :can-paste="!!copiedComponent"
          :is-locked="!!selectedComponent?.locked"
          :is-hidden="!!selectedComponent?.hidden"
          @close="ctxVisible = false"
          @action="handleCtxAction"
        />
      </main>

      <!-- Right property panel -->
      <aside class="gv-right-panel">
        <PropertyPanel
          v-if="selectedComponent"
          :component="selectedComponent"
          @update="handleUpdateComponent"
        />
        <ScreenConfigPanel
          v-else
          :screen-data="screenData"
          @update="handleUpdateScreenData"
        />
      </aside>
    </div>

    <!-- 画布设置弹窗 -->
    <CanvasConfig
      v-model:visible="canvasConfigVisible"
      :screen-data="screenData"
      @update="handleUpdateScreenData"
    />
  </div>
</template>

<script lang="ts" setup>
import { ScreenApi, type ScreenVO, type ScreenComponentVO, type ScreenDetailVO } from '@/api/databi/screen'
import ComponentToolbox from './ComponentToolbox.vue'
import LayerPanel from './LayerPanel.vue'
import PropertyPanel from './PropertyPanel.vue'
import ScreenCanvas from './ScreenCanvas.vue'
import ScreenContextMenu from '@/views/databi/dashboard/design/WidgetContextMenu.vue'
import AlignToolbar from './AlignToolbar.vue'
import CanvasConfig from './CanvasConfig.vue'
import ScreenConfigPanel from './ScreenConfigPanel.vue'

defineOptions({ name: 'DatabiScreenDesign' })

const route = useRoute()
const router = useRouter()
const message = useMessage()

// ── Left panel tabs ──
const leftTabs = [
  { key: 'component', label: '组件', icon: 'ep:grid' },
  { key: 'layer',     label: '图层', icon: 'ep:menu' }
]
const leftActiveTab = ref<string>('component')
const toggleLeftTab = (key: string) => {
  leftActiveTab.value = leftActiveTab.value === key ? '' : key
}

// ── State ──
const screenData = reactive<ScreenVO>({
  name: '',
  canvasWidth: 1920,
  canvasHeight: 1080,
  backgroundConfig: { type: 'color', color: '#0d1b2a', imageUrl: '', scaleMode: 'fill' },
  globalStyle: { fontFamily: 'Microsoft YaHei', colorScheme: [] },
  status: 'draft'
})
const components = ref<ScreenComponentVO[]>([])
const selectedComponentId = ref<number | null>(null)
const selectedComponentIds = ref<number[]>([])
const zoom = ref(1)
const saving = ref(false)
const canvasConfigVisible = ref(false)
const editingName = ref(false)
const canvasRef = ref()

const undoStack = ref<string[]>([])
const redoStack = ref<string[]>([])
const maxHistory = 50

const selectedComponent = computed(() =>
  components.value.find(c => c.id === selectedComponentId.value) ?? null
)
const selectedComponentsList = computed(() =>
  components.value.filter(c => selectedComponentIds.value.includes(c.id!))
)

// ── Load ──
const screenId = computed(() => Number(route.query.id))

const loadScreen = async () => {
  if (!screenId.value) return message.error('缺少大屏ID')
  try {
    const detail: ScreenDetailVO = await ScreenApi.getScreenDetail(screenId.value)
    Object.assign(screenData, detail.screen)
    components.value = detail.components || []
    pushHistory()
  } catch (e: any) {
    message.error('加载失败: ' + (e.message || ''))
  }
}

// ── History ──
const pushHistory = () => {
  undoStack.value.push(JSON.stringify(components.value))
  if (undoStack.value.length > maxHistory) undoStack.value.shift()
  redoStack.value = []
}

const undo = () => {
  if (undoStack.value.length <= 1) return
  redoStack.value.push(undoStack.value.pop()!)
  components.value = JSON.parse(undoStack.value[undoStack.value.length - 1])
  selectedComponentId.value = null
}

const redo = () => {
  if (!redoStack.value.length) return
  const next = redoStack.value.pop()!
  undoStack.value.push(next)
  components.value = JSON.parse(next)
  selectedComponentId.value = null
}

// ── Component ops ──
let nextTempId = -1

const handleAddComponent = (def: Partial<ScreenComponentVO>) => {
  const w = def.width || 200
  const h = def.height || 150
  const comp: ScreenComponentVO = {
    id: nextTempId--,
    screenId: screenId.value,
    componentType: def.componentType || 'text',
    title: def.title || '新组件',
    posX: Math.round((screenData.canvasWidth - w) / 2),
    posY: Math.round((screenData.canvasHeight - h) / 2),
    width: w, height: h,
    rotation: 0,
    zIndex: components.value.length + 1,
    locked: false, hidden: false,
    config: def.config || {},
    styleConfig: def.styleConfig || {},
    animationConfig: def.animationConfig || {}
  }
  components.value.push(comp)
  selectedComponentId.value = comp.id!
  selectedComponentIds.value = [comp.id!]
  pushHistory()
}

const handleSelectComponent = (id: number | null) => {
  selectedComponentId.value = id
  selectedComponentIds.value = id ? [id] : []
}

const handleMultiSelect = (ids: number[]) => {
  selectedComponentIds.value = ids
  selectedComponentId.value = ids.length > 0 ? ids[ids.length - 1] : null
}

const handleUpdateComponent = (updated: Partial<ScreenComponentVO>) => {
  const idx = components.value.findIndex(c => c.id === updated.id)
  if (idx >= 0) { components.value[idx] = { ...components.value[idx], ...updated }; pushHistory() }
}

const handleDeleteComponent = (id?: number) => {
  const tid = id ?? selectedComponentId.value
  if (!tid) return
  if (components.value.find(c => c.id === tid)?.locked) return message.warning('组件已锁定')
  components.value = components.value.filter(c => c.id !== tid)
  if (selectedComponentId.value === tid) { selectedComponentId.value = null; selectedComponentIds.value = [] }
  pushHistory()
}

const handleSwapZIndex = (id1: number, id2: number) => {
  const c1 = components.value.find(c => c.id === id1)
  const c2 = components.value.find(c => c.id === id2)
  if (!c1 || !c2) return
  const t = c1.zIndex || 0; c1.zIndex = c2.zIndex || 0; c2.zIndex = t
  pushHistory()
}

const handleToggleVisible = (id: number) => {
  const c = components.value.find(x => x.id === id)
  if (c) { c.hidden = !c.hidden; pushHistory() }
}

const handleToggleLock = (id: number) => {
  const c = components.value.find(x => x.id === id)
  if (c) { c.locked = !c.locked; pushHistory() }
}

const handleZoomChange = (z: number) => { zoom.value = Math.max(0.1, Math.min(3, z)) }
const handleUpdateScreenData = (data: Partial<ScreenVO>) => Object.assign(screenData, data)

// ── Align ──
const handleAlign = (d: { type: string; components: ScreenComponentVO[] }) => {
  d.components.forEach(u => {
    const idx = components.value.findIndex(c => c.id === u.id)
    if (idx >= 0) components.value[idx] = { ...components.value[idx], ...u }
  })
  pushHistory()
}

// ── Clipboard ──
const copiedComponent = ref<ScreenComponentVO | null>(null)

const copyComponent = () => {
  if (selectedComponent.value) copiedComponent.value = JSON.parse(JSON.stringify(selectedComponent.value))
}

const pasteComponent = () => {
  if (!copiedComponent.value) return
  const p: ScreenComponentVO = { ...copiedComponent.value, id: nextTempId--, posX: copiedComponent.value.posX + 20, posY: copiedComponent.value.posY + 20, title: (copiedComponent.value.title || '') + ' 副本' }
  components.value.push(p)
  selectedComponentId.value = p.id!
  selectedComponentIds.value = [p.id!]
  pushHistory()
}

const cutComponent = () => { copyComponent(); handleDeleteComponent() }

// ── Context menu ──
const ctxVisible = ref(false), ctxX = ref(0), ctxY = ref(0)

const handleContextMenu = (payload: { componentId: number; event: MouseEvent }) => {
  selectedComponentId.value = payload.componentId
  selectedComponentIds.value = [payload.componentId]
  ctxX.value = payload.event.clientX
  ctxY.value = payload.event.clientY
  ctxVisible.value = true
}

const toggleLock = () => {
  if (!selectedComponent.value) return
  const idx = components.value.findIndex(c => c.id === selectedComponent.value!.id)
  if (idx >= 0) { components.value[idx] = { ...components.value[idx], locked: !components.value[idx].locked }; pushHistory() }
}

const toggleHide = () => {
  if (!selectedComponent.value) return
  const idx = components.value.findIndex(c => c.id === selectedComponent.value!.id)
  if (idx >= 0) { components.value[idx] = { ...components.value[idx], hidden: !components.value[idx].hidden }; pushHistory() }
}

const renameComponent = () => {
  if (!selectedComponent.value) return
  const name = prompt('请输入新名称', selectedComponent.value.title || '')
  if (name !== null) {
    const idx = components.value.findIndex(c => c.id === selectedComponent.value!.id)
    if (idx >= 0) { components.value[idx] = { ...components.value[idx], title: name }; pushHistory() }
  }
}

const moveZIndex = (dir: 'top' | 'bottom' | 'up' | 'down') => {
  if (!selectedComponent.value) return
  const idx = components.value.findIndex(c => c.id === selectedComponent.value!.id)
  if (idx < 0) return
  const [item] = components.value.splice(idx, 1)
  if (dir === 'top') components.value.push(item)
  else if (dir === 'bottom') components.value.unshift(item)
  else if (dir === 'up' && idx < components.value.length) components.value.splice(idx + 1, 0, item)
  else if (dir === 'down' && idx > 0) components.value.splice(idx - 1, 0, item)
  else components.value.splice(idx, 0, item)
  pushHistory()
}

const handleCtxAction = (type: string) => {
  const map: Record<string, () => void> = {
    copy: copyComponent, paste: pasteComponent, cut: cutComponent,
    delete: () => handleDeleteComponent(),
    lock: toggleLock, hide: toggleHide, rename: renameComponent,
    toTop: () => moveZIndex('top'), toBottom: () => moveZIndex('bottom'),
    moveUp: () => moveZIndex('up'), moveDown: () => moveZIndex('down')
  }
  map[type]?.()
}

// ── Save / Publish ──
const handleSave = async () => {
  saving.value = true
  try {
    await ScreenApi.updateScreen({ ...screenData, id: screenId.value })
    await ScreenApi.saveComponentBatch(screenId.value, components.value)
    await loadScreen()
    message.success('保存成功')
  } catch (e: any) {
    message.error('保存失败: ' + (e.message || ''))
  } finally {
    saving.value = false
  }
}

const handlePreview = () => {
  window.open(router.resolve('/databi/screen/preview?id=' + screenId.value).href, '_blank')
}

const handlePublish = async () => {
  try {
    await message.confirm('确认发布大屏？发布后将覆盖当前已发布版本。')
    await handleSave()
    await ScreenApi.publishScreen(screenId.value)
    screenData.status = 'published'
    message.success('发布成功')
  } catch {}
}

const handleBack = () => router.push('/databi/develop/screen')
const startEditName = () => { editingName.value = true }
const finishEditName = () => { editingName.value = false }

// ── Keyboard ──
const onKeyDown = (e: KeyboardEvent) => {
  const tag = (e.target as HTMLElement)?.tagName
  if (['INPUT', 'TEXTAREA'].includes(tag)) return
  const ctrl = e.ctrlKey || e.metaKey
  if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); handleDeleteComponent() }
  if (ctrl && e.key === 'z' && !e.shiftKey) { e.preventDefault(); undo() }
  if (ctrl && ((e.key === 'z' && e.shiftKey) || e.key === 'y')) { e.preventDefault(); redo() }
  if (ctrl && e.key === 'c') { e.preventDefault(); copyComponent() }
  if (ctrl && e.key === 'v') { e.preventDefault(); pasteComponent() }
  if (ctrl && e.key === 's') { e.preventDefault(); handleSave() }
}

onMounted(() => { loadScreen(); window.addEventListener('keydown', onKeyDown) })
onBeforeUnmount(() => window.removeEventListener('keydown', onKeyDown))
</script>

<style lang="scss" scoped>
// ── Design tokens (与仪表盘设计器统一) ────────────────────
$bg-app:     #0a0d14;
$bg-toolbar: #111520;
$bg-panel:   #161b27;
$bg-panel-s: #1c2233;
$border:     #252d42;
$border-l:   #2e3a52;
$text-1:     #e2e8f5;
$text-2:     #8a94aa;
$text-3:     #5a6480;
$primary:    #4f80ff;
$primary-h:  #6b97ff;
$toolbar-h:  52px;
$left-w:     240px;
$right-w:    300px;

.gv-screen-designer {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  background: $bg-app;
  color: $text-1;
  font-size: 13px;
}

// ── Toolbar ────────────────────────────────────────────────
.gv-toolbar {
  display: flex;
  align-items: center;
  height: $toolbar-h;
  background: $bg-toolbar;
  border-bottom: 1px solid $border;
  padding: 0 12px;
  flex-shrink: 0;
  z-index: 200;

  &__left, &__right {
    display: flex;
    align-items: center;
    gap: 4px;
    flex: 0 0 auto;
  }

  &__center {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 2px;
  }

  &__sep {
    width: 1px;
    height: 28px;
    background: $border-l;
    margin: 0 8px;
    flex-shrink: 0;
  }

  &__back {
    display: flex;
    align-items: center;
    gap: 5px;
    padding: 5px 10px;
    border: none;
    border-radius: 6px;
    background: transparent;
    color: $text-2;
    cursor: pointer;
    font-size: 13px;
    transition: all .15s;
    &:hover { background: rgba(255,255,255,.06); color: $text-1; }
  }

  &__tab {
    display: flex;
    align-items: center;
    gap: 5px;
    padding: 6px 14px;
    border: 1px solid transparent;
    border-radius: 6px;
    background: transparent;
    color: $text-2;
    cursor: pointer;
    font-size: 13px;
    transition: all .15s;
    &:hover { color: $text-1; background: rgba(255,255,255,.05); }
    &--active { color: $primary; background: rgba(79,128,255,.12); border-color: rgba(79,128,255,.3); }
  }

  &__icon-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border: none;
    border-radius: 6px;
    background: transparent;
    color: $text-2;
    cursor: pointer;
    transition: all .15s;
    &:hover:not(:disabled) { background: rgba(255,255,255,.07); color: $text-1; }
    &:disabled { opacity: .3; cursor: not-allowed; }
  }

  &__info {
    font-family: monospace;
    font-size: 11px;
    color: $text-3;
    padding: 0 6px;
    background: rgba(255,255,255,.04);
    border-radius: 4px;
    border: 1px solid $border;
    line-height: 22px;
  }

  &__action-btn {
    display: flex;
    align-items: center;
    gap: 5px;
    padding: 6px 12px;
    border: 1px solid $border-l;
    border-radius: 6px;
    background: rgba(255,255,255,.04);
    color: $text-1;
    cursor: pointer;
    font-size: 13px;
    transition: all .15s;
    &:hover:not(:disabled) { border-color: $primary; color: $primary; background: rgba(79,128,255,.08); }
    &:disabled { opacity: .35; cursor: not-allowed; }
  }

  &__publish-btn {
    display: flex;
    align-items: center;
    gap: 5px;
    padding: 6px 16px;
    border: none;
    border-radius: 6px;
    background: $primary;
    color: #fff;
    cursor: pointer;
    font-size: 13px;
    font-weight: 600;
    transition: all .15s;
    box-shadow: 0 0 16px rgba(79,128,255,.4);
    &:hover { background: $primary-h; }
    &:active { transform: scale(.97); }
  }

  &__status-badge {
    font-size: 11px;
    color: #36d399;
    background: rgba(54,211,153,.12);
    border: 1px solid rgba(54,211,153,.3);
    border-radius: 10px;
    padding: 2px 8px;
  }
}

// ── Screen name ────────────────────────────────────────────
.gv-screen-name {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  border-radius: 6px;
  cursor: text;
  max-width: 240px;
  transition: background .15s;
  &:hover { background: rgba(255,255,255,.05); }

  &__icon { color: $primary; flex-shrink: 0; }

  &__text {
    font-size: 14px;
    font-weight: 600;
    color: $text-1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__pencil {
    color: $text-3;
    opacity: 0;
    transition: opacity .15s;
    .gv-screen-name:hover & { opacity: 1; }
  }

  &__input {
    width: 180px;
    :deep(.el-input__wrapper) {
      background: rgba(79,128,255,.08);
      border: 1px solid $primary;
      box-shadow: none;
      border-radius: 4px;
    }
    :deep(.el-input__inner) { color: $text-1; font-size: 14px; font-weight: 600; }
  }
}

// ── Body ───────────────────────────────────────────────────
.gv-body {
  display: flex;
  flex: 1;
  overflow: hidden;
}

// ── Left panel ─────────────────────────────────────────────
.gv-left-panel {
  width: $left-w;
  flex-shrink: 0;
  background: $bg-panel;
  border-right: 1px solid $border;
  overflow: hidden;
  display: flex;
  flex-direction: column;

  &__inner {
    flex: 1;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
}

// ── Canvas area ────────────────────────────────────────────
.gv-canvas-area {
  flex: 1;
  overflow: hidden;
  position: relative;
  background: $bg-app;
  background-image: radial-gradient(circle, rgba(255,255,255,.03) 1px, transparent 1px);
  background-size: 20px 20px;
}

// ── Align bar ──────────────────────────────────────────────
.gv-align-bar {
  position: absolute;
  top: 10px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 100;
  background: $bg-panel-s;
  border: 1px solid $border-l;
  border-radius: 8px;
  padding: 4px 8px;
  box-shadow: 0 4px 16px rgba(0,0,0,.4);
  backdrop-filter: blur(8px);
}

// ── Right panel ────────────────────────────────────────────
.gv-right-panel {
  width: $right-w;
  flex-shrink: 0;
  background: $bg-panel;
  border-left: 1px solid $border;
  overflow-y: auto;
}

// ── Transitions ────────────────────────────────────────────
.gv-slide-enter-active, .gv-slide-leave-active { transition: width .22s ease, opacity .2s; overflow: hidden; }
.gv-slide-enter-from, .gv-slide-leave-to { width: 0 !important; opacity: 0; }
.gv-fade-enter-active, .gv-fade-leave-active { transition: opacity .2s; }
.gv-fade-enter-from, .gv-fade-leave-to { opacity: 0; }
</style>

<!-- ComponentToolbox 在左侧面板中的深色样式覆盖 -->
<style lang="scss">
.gv-left-panel .component-toolbox {
  flex-direction: column;
  align-items: stretch;
  gap: 0;
  padding: 8px;

  .tb-cat {
    width: 100%;
  }

  .tb-cat__btn {
    flex-direction: row;
    justify-content: flex-start;
    gap: 10px;
    padding: 9px 12px;
    border-radius: 7px;
    width: 100%;

    &:hover { background: rgba(79,128,255,.1); }
  }

  .tb-cat__icon-wrap {
    color: #8a94aa;
    width: 20px;
    height: 20px;
    .tb-cat__btn:hover & { color: #4f80ff; }
  }

  .tb-cat__label {
    font-size: 13px;
    color: #c4cfe5;
    margin-top: 0;
    .tb-cat__btn:hover & { color: #e2e8f5; }
  }
}
</style>
