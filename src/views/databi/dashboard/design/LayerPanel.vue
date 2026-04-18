<template>
  <div class="gv-layer">
    <div class="gv-layer__header">
      <span class="gv-layer__title">图层</span>
      <span class="gv-layer__count">{{ widgets.length }}</span>
    </div>

    <el-scrollbar class="gv-layer__scroll">
      <div class="gv-layer__list">
        <div
          v-for="widget in reversedWidgets"
          :key="widget.id"
          class="gv-layer__item"
          :class="{
            'gv-layer__item--selected': widget.id === selectedId,
            'gv-layer__item--locked': widget.config?.locked,
            'gv-layer__item--hidden': widget.config?.hidden
          }"
          @click="emit('select', widget.id!)"
        >
          <!-- Drag handle -->
          <span class="gv-layer__drag">
            <Icon icon="ep:rank" :size="13" />
          </span>

          <!-- Type icon -->
          <span class="gv-layer__type-icon">
            <Icon :icon="getWidgetIcon(widget.widgetType)" :size="13" />
          </span>

          <!-- Name -->
          <span class="gv-layer__name" :title="widget.title">
            {{ widget.title || widget.widgetType }}
          </span>

          <!-- Actions -->
          <div class="gv-layer__actions">
            <el-tooltip :content="widget.config?.locked ? '解锁' : '锁定'" placement="top">
              <button
                class="gv-layer__action-btn"
                :class="{ 'gv-layer__action-btn--active': widget.config?.locked }"
                @click.stop="emit('toggle-lock', widget.id!)"
              >
                <Icon :icon="widget.config?.locked ? 'ep:lock' : 'ep:unlock'" :size="12" />
              </button>
            </el-tooltip>
            <el-tooltip :content="widget.config?.hidden ? '显示' : '隐藏'" placement="top">
              <button
                class="gv-layer__action-btn"
                :class="{ 'gv-layer__action-btn--active': widget.config?.hidden }"
                @click.stop="emit('toggle-hide', widget.id!)"
              >
                <Icon :icon="widget.config?.hidden ? 'ep:hide' : 'ep:view'" :size="12" />
              </button>
            </el-tooltip>
          </div>
        </div>

        <!-- Empty state -->
        <div v-if="!widgets.length" class="gv-layer__empty">
          <Icon icon="ep:menu" :size="28" />
          <p>暂无组件</p>
        </div>
      </div>
    </el-scrollbar>
  </div>
</template>

<script lang="ts" setup>
import type { DashboardWidgetVO } from '@/api/databi/dashboard'

defineOptions({ name: 'LayerPanel' })

const props = defineProps<{
  widgets: DashboardWidgetVO[]
  selectedId: number | null
}>()

const emit = defineEmits<{
  select: [id: number]
  'update-order': [widgets: DashboardWidgetVO[]]
  'toggle-lock': [id: number]
  'toggle-hide': [id: number]
}>()

const reversedWidgets = computed(() => [...props.widgets].reverse())

const widgetIconMap: Record<string, string> = {
  chart: 'ep:pie-chart',
  'chart-table': 'ep:grid',
  'chart-card': 'ep:data-board',
  'chart-map': 'ep:location',
  filter: 'ep:filter',
  'filter-input': 'ep:search',
  'filter-date': 'ep:calendar',
  'filter-number': 'ep:sort',
  text: 'ep:document-remove',
  'rich-text': 'ep:document',
  image: 'ep:picture',
  video: 'ep:video-camera',
  iframe: 'ep:monitor',
  tab: 'ep:files',
  decoration: 'ep:full-screen',
  'decoration-divider': 'ep:minus'
}

const getWidgetIcon = (type: string) => widgetIconMap[type] || 'ep:box'
</script>

<style lang="scss" scoped>
$bg:       #ffffff;
$bg-hover: rgba(51,112,255,.06);
$border:   #e4e7ed;
$text-1:   #1f2329;
$text-2:   #646a73;
$text-3:   #909399;
$primary:  #3370ff;
$selected-bg: rgba(51,112,255,.06);
$selected-bd: rgba(51,112,255,.3);

.gv-layer {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: $bg;
}

.gv-layer__header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 14px 8px;
  flex-shrink: 0;
}
.gv-layer__title { font-size: 13px; font-weight: 600; color: $text-1; }
.gv-layer__count {
  font-size: 11px;
  color: $text-3;
  background: rgba(255,255,255,.06);
  padding: 1px 6px;
  border-radius: 10px;
}

.gv-layer__scroll { flex: 1; }
.gv-layer__list { padding: 4px 8px 8px; }

.gv-layer__item {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 6px 8px;
  border-radius: 6px;
  cursor: pointer;
  border: 1px solid transparent;
  transition: all .12s;
  margin-bottom: 2px;

  &:hover {
    background: $bg-hover;
    .gv-layer__actions { opacity: 1; }
  }

  &--selected {
    background: $selected-bg;
    border-color: $selected-bd;
    .gv-layer__name { color: $primary; }
  }

  &--locked .gv-layer__name { color: $text-3; }
  &--hidden { opacity: .5; }
}

.gv-layer__drag {
  color: $text-3;
  cursor: grab;
  display: flex;
  flex-shrink: 0;
}

.gv-layer__type-icon {
  color: $text-2;
  display: flex;
  flex-shrink: 0;
}

.gv-layer__name {
  flex: 1;
  font-size: 12px;
  color: $text-1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}

.gv-layer__actions {
  display: flex;
  gap: 2px;
  opacity: 0;
  transition: opacity .12s;
  flex-shrink: 0;
}

.gv-layer__action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: $text-3;
  cursor: pointer;
  transition: all .12s;
  &:hover { background: rgba(255,255,255,.07); color: $text-1; }
  &--active { color: $primary; }
}

.gv-layer__empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 0;
  color: $text-3;
  gap: 8px;
  p { font-size: 12px; margin: 0; }
}
</style>
