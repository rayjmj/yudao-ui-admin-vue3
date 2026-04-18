<template>
  <div class="ybi-mobile-layout-editor">
    <!-- Header -->
    <div class="ybi-mobile-layout-editor__header">
      <el-button link class="ybi-mobile-layout-editor__back-btn" @click="emit('close')">
        <Icon icon="ep:arrow-left" />
      </el-button>
      <span class="ybi-mobile-layout-editor__header-title">移动端布局配置</span>
      <div class="ybi-mobile-layout-editor__header-right">
        <span class="ybi-mobile-layout-editor__switch-label">启用移动端</span>
        <el-switch v-model="mobileEnabled" size="small" />
        <el-button size="small" :disabled="!mobileEnabled" @click="resetToDefault">
          <Icon icon="ep:refresh" />
          <span>重置</span>
        </el-button>
        <el-button type="primary" size="small" :loading="saving" @click="handleSave">
          <Icon icon="ep:check" />
          <span>保存</span>
        </el-button>
      </div>
    </div>

    <!-- Body: enabled state -->
    <div v-if="mobileEnabled" class="ybi-mobile-layout-editor__body">
      <!-- Left: phone frame preview -->
      <div class="ybi-mobile-layout-editor__preview-area">
        <div class="ybi-phone-frame">
          <!-- Notch -->
          <div class="ybi-phone-frame__notch"></div>
          <!-- Status bar -->
          <div class="ybi-phone-frame__status-bar">
            <span class="ybi-phone-frame__time">9:41</span>
          </div>
          <!-- Nav bar -->
          <div class="ybi-phone-frame__nav-bar">
            <Icon icon="ep:arrow-left" class="ybi-phone-frame__nav-back" />
            <span class="ybi-phone-frame__nav-title">{{ dashboardName || '仪表盘' }}</span>
            <span></span>
          </div>
          <!-- Widget list -->
          <div class="ybi-phone-frame__content">
            <template v-for="item in visibleWidgets" :key="item.widgetId">
              <div class="ybi-phone-widget-card">
                <Icon :icon="getWidgetIcon(item.widgetType)" class="ybi-phone-widget-card__icon" />
                <span class="ybi-phone-widget-card__name">{{ item.title }}</span>
              </div>
            </template>
            <div v-if="visibleWidgets.length === 0" class="ybi-phone-frame__empty">
              <span>暂无可见组件</span>
            </div>
          </div>
          <!-- Home indicator -->
          <div class="ybi-phone-frame__home-bar">
            <div class="ybi-phone-frame__home-pill"></div>
          </div>
        </div>
      </div>

      <!-- Right: widget config list -->
      <div class="ybi-mobile-layout-editor__config-area">
        <div class="ybi-mobile-layout-editor__config-header">
          <span class="ybi-mobile-layout-editor__config-title">组件列表</span>
          <span class="ybi-mobile-layout-editor__config-count">{{ localWidgets.length }}</span>
        </div>
        <div class="ybi-mobile-layout-editor__config-tip">
          <Icon icon="ep:info-filled" />
          <span>拖拽排序可调整移动端组件顺序，关闭开关可隐藏组件</span>
        </div>
        <div ref="sortableContainerRef" class="ybi-mobile-layout-editor__widget-list">
          <div
            v-for="(item, index) in localWidgets"
            :key="item.widgetId"
            class="ybi-mobile-widget-row"
            :class="{ 'ybi-mobile-widget-row--hidden': !item.visible }"
          >
            <div class="ybi-mobile-widget-row__drag-handle">
              <Icon icon="ep:rank" />
            </div>
            <span class="ybi-mobile-widget-row__index">{{ index + 1 }}</span>
            <Icon :icon="getWidgetIcon(item.widgetType)" class="ybi-mobile-widget-row__icon" />
            <div class="ybi-mobile-widget-row__info">
              <span class="ybi-mobile-widget-row__name">{{ item.title }}</span>
              <span class="ybi-mobile-widget-row__type">{{ getWidgetTypeLabel(item.widgetType) }}</span>
            </div>
            <el-switch
              v-model="item.visible"
              size="small"
              class="ybi-mobile-widget-row__switch"
            />
          </div>
          <div v-if="localWidgets.length === 0" class="ybi-mobile-layout-editor__empty-list">
            暂无组件
          </div>
        </div>
      </div>
    </div>

    <!-- Body: disabled state -->
    <div v-else class="ybi-mobile-layout-editor__disabled">
      <div class="ybi-mobile-layout-editor__disabled-content">
        <Icon icon="ep:cellphone" class="ybi-mobile-layout-editor__disabled-icon" />
        <div class="ybi-mobile-layout-editor__disabled-title">移动端布局</div>
        <div class="ybi-mobile-layout-editor__disabled-desc">
          启用后可为移动端单独配置组件排列和可见性，提升手机端浏览体验
        </div>
        <el-button type="primary" @click="mobileEnabled = true">
          <Icon icon="ep:cellphone" />
          <span>立即启用</span>
        </el-button>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { DashboardApi } from '@/api/databi/dashboard'
import { getWidgetTypeLabel, isDecorationWidgetType } from '@/views/databi/components/widgetTypes'
import { ElMessage } from 'element-plus'

defineOptions({ name: 'MobileLayoutEditor' })

/** Mobile widget item structure */
interface MobileWidgetItem {
  widgetId: number
  widgetType: string
  title: string
  visible: boolean
}

const props = defineProps<{
  dashboardId: number
  dashboardName: string
  widgets: Array<{ id?: number; widgetType: string; title?: string }>
}>()

const emit = defineEmits<{
  saved: []
  close: []
}>()

const mobileEnabled = ref(false)
const localWidgets = ref<MobileWidgetItem[]>([])
const saving = ref(false)
const sortableContainerRef = ref<HTMLElement | null>(null)
let sortableInstance: any = null

/** Visible widgets for the phone preview */
const visibleWidgets = computed(() => localWidgets.value.filter((w) => w.visible))

/** Map widget type to a representative icon */
const getWidgetIcon = (type: string): string => {
  const iconMap: Record<string, string> = {
    chart: 'ep:data-analysis',
    'chart-table': 'ep:grid',
    'chart-card': 'ep:odometer',
    'chart-map': 'ep:map-location',
    filter: 'ep:filter',
    'filter-input': 'ep:search',
    'filter-date': 'ep:calendar',
    'filter-number': 'ep:sort',
    text: 'ep:document',
    'text-marquee': 'ep:right',
    image: 'ep:picture',
    video: 'ep:video-camera',
    iframe: 'ep:monitor',
    tab: 'ep:menu',
    decoration: 'ep:magic-stick',
    'decoration-divider': 'ep:semi-select',
    'time-clock': 'ep:clock',
    'rich-text': 'ep:edit',
    'rect-shape': 'ep:full-screen',
    'circle-shape': 'ep:aim'
  }
  return iconMap[type] || 'ep:files'
}

/** Build default layout from the desktop widgets */
const buildDefaultLayout = (): MobileWidgetItem[] => {
  return props.widgets.map((w) => ({
    widgetId: w.id!,
    widgetType: w.widgetType,
    title: w.title || getWidgetTypeLabel(w.widgetType),
    visible: !isDecorationWidgetType(w.widgetType)
  }))
}

/** Load existing mobile layout from API */
const loadLayout = async () => {
  try {
    const data = await DashboardApi.getMobileLayout(props.dashboardId)
    if (data && data.enabled && Array.isArray(data.items) && data.items.length > 0) {
      mobileEnabled.value = true
      // Reconcile with current desktop widgets
      const desktopIds = new Set(props.widgets.map((w) => w.id))
      const savedMap = new Map<number, { visible: boolean; order: number }>()
      data.items.forEach((item: any, idx: number) => {
        savedMap.set(item.widgetId, { visible: item.visible !== false, order: idx })
      })

      const result: MobileWidgetItem[] = []
      // Add saved items that still exist in desktop
      const sorted = [...savedMap.entries()]
        .filter(([id]) => desktopIds.has(id))
        .sort((a, b) => a[1].order - b[1].order)
      for (const [id, cfg] of sorted) {
        const w = props.widgets.find((x) => x.id === id)!
        result.push({
          widgetId: id,
          widgetType: w.widgetType,
          title: w.title || getWidgetTypeLabel(w.widgetType),
          visible: cfg.visible
        })
      }
      // Append new desktop widgets not yet in saved layout
      for (const w of props.widgets) {
        if (!savedMap.has(w.id!)) {
          result.push({
            widgetId: w.id!,
            widgetType: w.widgetType,
            title: w.title || getWidgetTypeLabel(w.widgetType),
            visible: !isDecorationWidgetType(w.widgetType)
          })
        }
      }
      localWidgets.value = result
    } else {
      mobileEnabled.value = false
      localWidgets.value = buildDefaultLayout()
    }
  } catch {
    mobileEnabled.value = false
    localWidgets.value = buildDefaultLayout()
  }
}

/** Reset layout to default from desktop widgets */
const resetToDefault = () => {
  localWidgets.value = buildDefaultLayout()
}

/** Save mobile layout via API */
const handleSave = async () => {
  saving.value = true
  try {
    await DashboardApi.saveMobileLayout({
      dashboardId: props.dashboardId,
      enabled: mobileEnabled.value,
      items: localWidgets.value.map((w, idx) => ({
        widgetId: w.widgetId,
        visible: w.visible,
        order: idx
      }))
    })
    ElMessage.success('移动端布局已保存')
    emit('saved')
  } catch (e) {
    console.error('保存移动端布局失败', e)
    ElMessage.error('保存失败，请重试')
  } finally {
    saving.value = false
  }
}

/** Initialize SortableJS for drag reorder */
const initSortable = async () => {
  if (!sortableContainerRef.value) return
  try {
    const Sortable = (await import('sortablejs')).default
    sortableInstance = new Sortable(sortableContainerRef.value, {
      animation: 150,
      handle: '.ybi-mobile-widget-row__drag-handle',
      ghostClass: 'ybi-mobile-widget-row--ghost',
      onEnd: (evt: any) => {
        const { oldIndex, newIndex } = evt
        if (oldIndex == null || newIndex == null || oldIndex === newIndex) return
        const moved = localWidgets.value.splice(oldIndex, 1)[0]
        localWidgets.value.splice(newIndex, 0, moved)
      }
    })
  } catch (e) {
    console.warn('SortableJS not available, drag reorder disabled', e)
  }
}

/** Sync with desktop widget changes */
watch(
  () => props.widgets,
  () => {
    if (localWidgets.value.length === 0) {
      localWidgets.value = buildDefaultLayout()
      return
    }
    const currentIds = new Set(localWidgets.value.map((w) => w.widgetId))
    const desktopIds = new Set(props.widgets.map((w) => w.id))
    // Remove widgets no longer in desktop
    localWidgets.value = localWidgets.value.filter((w) => desktopIds.has(w.widgetId))
    // Append new desktop widgets
    for (const w of props.widgets) {
      if (!currentIds.has(w.id!)) {
        localWidgets.value.push({
          widgetId: w.id!,
          widgetType: w.widgetType,
          title: w.title || getWidgetTypeLabel(w.widgetType),
          visible: !isDecorationWidgetType(w.widgetType)
        })
      }
    }
    // Update titles
    for (const item of localWidgets.value) {
      const w = props.widgets.find((x) => x.id === item.widgetId)
      if (w) {
        item.title = w.title || getWidgetTypeLabel(w.widgetType)
        item.widgetType = w.widgetType
      }
    }
  },
  { deep: true }
)

onMounted(async () => {
  await loadLayout()
  await nextTick()
  initSortable()
})

onBeforeUnmount(() => {
  if (sortableInstance) {
    sortableInstance.destroy()
    sortableInstance = null
  }
})
</script>

<style lang="scss" scoped>
.ybi-mobile-layout-editor {
  position: absolute;
  inset: 0;
  z-index: 200;
  background: #f0f2f5;
  display: flex;
  flex-direction: column;

  // ── Header ──────────────────────────────────────────────────────────────
  &__header {
    height: 52px;
    background: #fff;
    border-bottom: 1px solid #e5e6eb;
    display: flex;
    align-items: center;
    padding: 0 16px;
    flex-shrink: 0;
    gap: 12px;
  }

  &__back-btn {
    font-size: 18px;
    color: #646a73;

    &:hover {
      color: #3370ff;
    }
  }

  &__header-title {
    font-size: 15px;
    font-weight: 600;
    color: #1f2329;
  }

  &__header-right {
    margin-left: auto;
    display: flex;
    align-items: center;
    gap: 12px;
  }

  &__switch-label {
    font-size: 13px;
    color: #646a73;
  }

  // ── Body ────────────────────────────────────────────────────────────────
  &__body {
    flex: 1;
    display: flex;
    overflow: hidden;
    min-height: 0;
  }

  // ── Left: phone frame preview ───────────────────────────────────────────
  &__preview-area {
    width: 420px;
    flex-shrink: 0;
    display: flex;
    align-items: flex-start;
    justify-content: center;
    padding: 32px 0;
    overflow-y: auto;
  }

  // ── Right: config area ──────────────────────────────────────────────────
  &__config-area {
    flex: 1;
    display: flex;
    flex-direction: column;
    background: #fff;
    border-left: 1px solid #e5e6eb;
    overflow: hidden;
  }

  &__config-header {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 16px 20px 12px;
    flex-shrink: 0;
  }

  &__config-title {
    font-size: 14px;
    font-weight: 600;
    color: #1f2329;
  }

  &__config-count {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 20px;
    height: 20px;
    padding: 0 6px;
    border-radius: 10px;
    background: #f2f3f5;
    font-size: 12px;
    font-weight: 600;
    color: #646a73;
  }

  &__config-tip {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 0 20px 12px;
    padding: 8px 12px;
    background: #fff7e8;
    border-radius: 4px;
    font-size: 12px;
    color: #ff7d00;
    flex-shrink: 0;
  }

  &__widget-list {
    flex: 1;
    overflow-y: auto;
    padding: 0 20px 20px;
  }

  &__empty-list {
    text-align: center;
    padding: 40px 0;
    color: #646a73;
    font-size: 13px;
  }

  // ── Disabled state ──────────────────────────────────────────────────────
  &__disabled {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__disabled-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    max-width: 320px;
    text-align: center;
  }

  &__disabled-icon {
    font-size: 64px;
    color: #c0c4cc;
  }

  &__disabled-title {
    font-size: 18px;
    font-weight: 600;
    color: #1f2329;
  }

  &__disabled-desc {
    font-size: 14px;
    color: #646a73;
    line-height: 1.6;
  }
}

// ── Phone frame ─────────────────────────────────────────────────────────────
.ybi-phone-frame {
  width: 375px;
  min-height: 680px;
  background: #1a1a1a;
  border-radius: 48px;
  border: 8px solid #1a1a1a;
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15), inset 0 0 0 1px rgba(255, 255, 255, 0.1);

  &__notch {
    width: 100px;
    height: 28px;
    background: #1a1a1a;
    border-radius: 0 0 16px 16px;
    align-self: center;
    position: relative;
    z-index: 2;
  }

  &__status-bar {
    display: flex;
    justify-content: center;
    padding: 0 24px;
    height: 8px;
    background: #fff;
  }

  &__time {
    font-size: 10px;
    font-weight: 600;
    color: transparent;
  }

  &__nav-bar {
    display: flex;
    align-items: center;
    height: 44px;
    padding: 0 12px;
    background: #fff;
    border-bottom: 1px solid #f0f0f0;
  }

  &__nav-back {
    font-size: 18px;
    color: #1f2329;
  }

  &__nav-title {
    flex: 1;
    text-align: center;
    font-size: 15px;
    font-weight: 600;
    color: #1f2329;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__content {
    flex: 1;
    background: #f0f2f5;
    padding: 12px;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  &__empty {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 13px;
    color: #646a73;
  }

  &__home-bar {
    height: 28px;
    background: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__home-pill {
    width: 134px;
    height: 5px;
    background: #1a1a1a;
    border-radius: 3px;
  }
}

// ── Phone widget mini card ──────────────────────────────────────────────────
.ybi-phone-widget-card {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);

  &__icon {
    font-size: 18px;
    color: #3370ff;
    flex-shrink: 0;
  }

  &__name {
    font-size: 13px;
    color: #1f2329;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

// ── Widget config row ───────────────────────────────────────────────────────
.ybi-mobile-widget-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  margin-bottom: 4px;
  background: #fff;
  border: 1px solid #e5e6eb;
  border-radius: 6px;
  transition: background 0.15s, opacity 0.15s;

  &:hover {
    background: #f7f8fa;
  }

  &--hidden {
    opacity: 0.5;
  }

  &--ghost {
    opacity: 0.3;
    background: #e8f3ff;
  }

  &__drag-handle {
    cursor: grab;
    font-size: 16px;
    color: #c0c4cc;
    flex-shrink: 0;
    display: flex;
    align-items: center;

    &:active {
      cursor: grabbing;
    }
  }

  &__index {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 22px;
    border-radius: 4px;
    background: #f2f3f5;
    font-size: 12px;
    font-weight: 600;
    color: #646a73;
    flex-shrink: 0;
  }

  &__icon {
    font-size: 18px;
    color: #3370ff;
    flex-shrink: 0;
  }

  &__info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  &__name {
    font-size: 13px;
    font-weight: 500;
    color: #1f2329;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__type {
    font-size: 11px;
    color: #646a73;
  }

  &__switch {
    flex-shrink: 0;
  }
}
</style>
