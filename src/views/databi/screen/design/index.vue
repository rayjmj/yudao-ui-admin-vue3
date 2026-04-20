<template>
  <div class="screen-designer" @keydown.stop>

    <!-- 顶部工具栏 -->
    <ScreenToolbar
      :name="store.screenName"
      :status="store.screenStatus"
      :dirty="store.isDirty"
      :saving="store.saving"
      :zoom="store.zoom"
      :can-undo="store.history.canUndo.value"
      :can-redo="store.history.canRedo.value"
      @undo="store.history.undo"
      @redo="store.history.redo"
      @save="store.save"
      @publish="store.publish"
      @update:name="store.screenName = $event"
      @update:zoom="store.zoom = $event"
    />

    <!-- 对齐工具栏（多选时出现） -->
    <AlignToolbar
      v-if="store.selectedIds.length > 1"
      @align="store.alignSelected"
      @distribute="store.distributeSelected"
    />

    <div class="designer-body">

      <!-- 左侧：组件库 + 图层 -->
      <div class="designer-left">
        <el-tabs v-model="leftTab" class="left-tabs">
          <el-tab-pane label="组件" name="library">
            <ComponentLibraryPanel @add="store.addComponent" />
          </el-tab-pane>
          <el-tab-pane label="图层" name="layers">
            <ScreenLayerPanel
              :components="store.components"
              :selected-ids="store.selectedIds"
              @select="store.select"
              @reorder="store.reorderComponents"
              @lock="(id, v) => store.updateComponent(id, { locked: v })"
              @toggle-visibility="(id) => store.updateComponent(id, { hidden: !store.components.find(c=>c.id===id)?.hidden })"
            />
          </el-tab-pane>
        </el-tabs>
      </div>

      <!-- 中间：画布 -->
      <div class="designer-canvas-outer" ref="outerEl" @click.self="store.deselectAll">
        <ScreenCanvas
          :components="store.components"
          :canvas-width="store.canvasWidth"
          :canvas-height="store.canvasHeight"
          :background="store.background"
          :selected-ids="store.selectedIds"
          :zoom="store.zoom"
          :show-rulers="store.showRulers"
          :show-guides="store.showGuides"
          @select="store.select"
          @deselect="store.deselectAll"
          @select-rect="store.selectByRect"
          @move="(id, pixel) => store.moveComponent(id, pixel)"
          @move-multi="(ids, dx, dy) => store.moveMultiple(ids, dx, dy)"
          @resize="(id, pixel) => store.moveComponent(id, pixel)"
          @context-menu="handleContextMenu"
        />
      </div>

      <!-- 右侧：属性面板 -->
      <div class="designer-right">
        <ScreenPropertyPanel
          v-if="store.selectedComponent"
          :component="store.selectedComponent"
          @update="(patch) => store.selectedId && store.updateComponent(store.selectedId, patch)"
          @update-style="(patch) => store.selectedId && store.updateComponentStyle(store.selectedId, patch)"
          @update-animation="(patch) => store.selectedId && store.updateComponentAnimation(store.selectedId, patch)"
        />
        <ScreenCanvasConfig
          v-else
          :canvas-width="store.canvasWidth"
          :canvas-height="store.canvasHeight"
          :background="store.background"
          @update="(patch) => Object.assign(store, patch)"
          @update-bg="(patch) => Object.assign(store.background, patch)"
        />
      </div>
    </div>

    <!-- 右键菜单 -->
    <WidgetContextMenu
      v-model="contextMenu.visible"
      :x="contextMenu.x"
      :y="contextMenu.y"
      :component="contextMenu.comp"
      @copy="store.copySelected"
      @cut="store.cutSelected"
      @paste="store.pasteFromClipboard"
      @duplicate="contextMenu.comp && store.duplicateComponent(contextMenu.comp.id)"
      @delete="store.removeSelected"
      @to-front="contextMenu.comp && store.bringToFront(contextMenu.comp.id)"
      @to-back="contextMenu.comp && store.sendToBack(contextMenu.comp.id)"
      @bring-forward="contextMenu.comp && store.bringForward(contextMenu.comp.id)"
      @send-backward="contextMenu.comp && store.sendBackward(contextMenu.comp.id)"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useScreenDesigner } from '@/databi-core/store/useScreenDesigner'
import { useKeyboard } from '@/databi-core/composables/useKeyboard'
import type { ScreenComponent } from '@/databi-core/types'

import ScreenToolbar from './ScreenToolbar.vue'
import ScreenCanvas from './ScreenCanvas.vue'
import ComponentLibraryPanel from './panels/ComponentLibraryPanel.vue'
import ScreenLayerPanel from './panels/ScreenLayerPanel.vue'
import ScreenPropertyPanel from './panels/ScreenPropertyPanel.vue'
import ScreenCanvasConfig from './panels/ScreenCanvasConfig.vue'
import AlignToolbar from './AlignToolbar.vue'
import WidgetContextMenu from './WidgetContextMenu.vue'

const route = useRoute()
const store = useScreenDesigner()
const leftTab = ref('library')
const outerEl = ref<HTMLElement>()

const contextMenu = reactive({
  visible: false,
  x: 0, y: 0,
  comp: null as ScreenComponent | null
})

useKeyboard({
  onUndo: () => store.history.undo(),
  onRedo: () => store.history.redo(),
  onCopy: store.copySelected,
  onCut: store.cutSelected,
  onPaste: store.pasteFromClipboard,
  onDelete: store.removeSelected,
  onSelectAll: store.selectAll,
  onSave: () => store.save().then(() => ElMessage.success('已保存')),
  onEscape: store.deselectAll,
  onArrow: (dir, step) => {
    const map = { up: { y: -step }, down: { y: step }, left: { x: -step }, right: { x: step } }
    for (const id of store.selectedIds) {
      const c = store.components.find(c => c.id === id)
      if (c) store.moveComponent(id, { x: c.pixel.x + (map[dir].x || 0), y: c.pixel.y + (map[dir].y || 0) })
    }
  }
})

function handleContextMenu(comp: ScreenComponent, e: MouseEvent) {
  e.preventDefault()
  contextMenu.comp = comp
  contextMenu.x = e.clientX
  contextMenu.y = e.clientY
  contextMenu.visible = true
  store.select(comp.id)
}

onMounted(async () => {
  const id = Number(route.query.id)
  if (!id) return
  try { await store.load(id) } catch { ElMessage.error('加载失败') }
})

onUnmounted(() => store.$reset())
</script>

<style scoped lang="scss">
.screen-designer {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #1a1a2e;
  color: #fff;
}

.designer-body {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.designer-left {
  width: 200px;
  flex-shrink: 0;
  background: #252540;
  border-right: 1px solid #333;
  overflow: hidden;
  display: flex;
  flex-direction: column;

  .left-tabs {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    :deep(.el-tabs__header) { background: #1e1e38; }
    :deep(.el-tabs__item) { color: rgba(255,255,255,0.6); &.is-active { color: #fff; } }
    :deep(.el-tabs__content) { flex: 1; overflow: hidden; }
    :deep(.el-tab-pane) { height: 100%; overflow-y: auto; }
  }
}

.designer-canvas-outer {
  flex: 1;
  overflow: auto;
  background: #111;
  display: flex;
  align-items: flex-start;
  justify-content: flex-start;
  padding: 40px;
}

.designer-right {
  width: 260px;
  flex-shrink: 0;
  background: #252540;
  border-left: 1px solid #333;
  overflow-y: auto;
  color: #e0e0e0;
}
</style>
