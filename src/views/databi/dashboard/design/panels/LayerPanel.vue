<template>
  <!-- 图层面板：支持拖排序（VueDraggable） + 锁定/显示/隐藏 -->
  <div class="layer-panel">
    <div class="layer-list" ref="listEl">
      <!-- 逆序展示（最上层在顶部） -->
      <div
        v-for="widget in reversedWidgets"
        :key="widget.id"
        class="layer-item"
        :class="{ 'is-selected': widget.id === selectedId, 'is-hidden': widget.hidden, 'is-locked': widget.locked }"
        @click="emit('select', widget.id)"
      >
        <!-- 拖拽手柄（真实可拖拽） -->
        <span class="drag-handle" title="拖拽排序">⠿</span>

        <!-- 类型图标 -->
        <el-icon class="type-icon" :size="13">
          <component :is="getIcon(widget.type)" />
        </el-icon>

        <!-- 标题（可内联编辑） -->
        <span
          class="layer-title"
          :title="widget.title"
          @dblclick.stop="startRename(widget)"
        >
          <el-input
            v-if="renamingId === widget.id"
            v-model="renameValue"
            size="small"
            autofocus
            @blur="commitRename(widget.id)"
            @keydown.enter="commitRename(widget.id)"
            @keydown.escape="renamingId = null"
            @click.stop
            style="width: 100px"
          />
          <template v-else>{{ widget.title || '未命名' }}</template>
        </span>

        <!-- 锁定 / 可见性 -->
        <div class="layer-actions">
          <el-icon
            :size="13"
            class="action-btn"
            :class="{ active: widget.hidden }"
            :title="widget.hidden ? '显示' : '隐藏'"
            @click.stop="emit('toggleVisibility', widget.id)"
          >
            <component :is="widget.hidden ? 'ep:hide' : 'ep:view'" />
          </el-icon>
          <el-icon
            :size="13"
            class="action-btn"
            :class="{ active: widget.locked }"
            :title="widget.locked ? '解锁' : '锁定'"
            @click.stop="emit('lock', widget.id, !widget.locked)"
          >
            <component :is="widget.locked ? 'ep:lock' : 'ep:unlock'" />
          </el-icon>
        </div>
      </div>

      <div v-if="!widgets.length" class="layer-empty">
        画布为空，请添加组件
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import Sortable from 'sortablejs'
import type { DashboardWidget } from '@/databi-core/types'

const props = defineProps<{
  widgets: DashboardWidget[]
  selectedId?: string | null
}>()

const emit = defineEmits<{
  select: [id: string]
  reorder: [ids: string[]]
  lock: [id: string, locked: boolean]
  toggleVisibility: [id: string]
  rename: [id: string, title: string]
}>()

const listEl = ref<HTMLElement>()
const renamingId = ref<string | null>(null)
const renameValue = ref('')

const reversedWidgets = computed(() => [...props.widgets].reverse())

function getIcon(type: string): string {
  const map: Record<string, string> = {
    chart: 'ep:histogram', 'chart-table': 'ep:grid', 'chart-card': 'ep:data-analysis',
    'chart-map': 'ep:location', filter: 'ep:arrow-down', text: 'ep:document',
    image: 'ep:picture', video: 'ep:video-camera', iframe: 'ep:monitor',
    tab: 'ep:notebook', decoration: 'ep:aim', 'canvas-board': 'ep:files'
  }
  return map[type] || 'ep:star'
}

function startRename(widget: DashboardWidget) {
  renamingId.value = widget.id
  renameValue.value = widget.title || ''
}

function commitRename(id: string) {
  if (renamingId.value === id) {
    emit('rename', id, renameValue.value)
    renamingId.value = null
  }
}

// SortableJS 实现真实拖排序
let sortable: Sortable | null = null
onMounted(() => {
  if (!listEl.value) return
  sortable = Sortable.create(listEl.value, {
    handle: '.drag-handle',
    animation: 150,
    onEnd(evt) {
      if (evt.oldIndex === evt.newIndex) return
      // 逆序 -> 转回正序 -> 发射
      const reversed = [...reversedWidgets.value.map(w => w.id)]
      const [moved] = reversed.splice(evt.oldIndex!, 1)
      reversed.splice(evt.newIndex!, 0, moved)
      emit('reorder', [...reversed].reverse())
    }
  })
})

onUnmounted(() => sortable?.destroy())
</script>

<style scoped lang="scss">
.layer-panel {
  height: 100%;
  padding: 4px 0;
  overflow-y: auto;
}

.layer-item {
  display: flex;
  padding: 5px 8px;
  margin: 0 4px;
  font-size: 12px;
  cursor: pointer;
  border-radius: 4px;
  transition: background 0.1s;
  align-items: center;
  gap: 6px;

  &:hover { background: #f5f7ff; }

&.is-selected {
  color: #5470c6;
  background: #e8f0ff;
}

&.is-hidden {
  opacity: 0.45;
}

&.is-locked .layer-title {
  color: #909399;
}
}

.drag-handle {
  font-size: 14px;
  color: #c0c4cc;
  cursor: grab;
  flex-shrink: 0;

  &:active {
    cursor: grabbing;
  }
}

.type-icon {
  flex-shrink: 0;
  color: #909399;
}

.layer-title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
}

.layer-actions {
  display: flex;
  gap: 4px;
  flex-shrink: 0;
  opacity: 0;

  .layer-item:hover & { opacity: 1; }
}

.action-btn {
  color: #c0c4cc;
  cursor: pointer;

  &:hover { color: #5470c6; }

  &.active { color: #5470c6; }
}

.layer-empty {
  padding: 24px;
  font-size: 12px;
  color: #c0c4cc;
  text-align: center;
}
</style>
