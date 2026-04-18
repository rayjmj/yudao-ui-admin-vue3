<template>
  <div class="layer-panel">
    <div
      v-for="(comp, index) in sortedComponents"
      :key="comp.id"
      class="layer-item"
      :class="{ selected: comp.id === selectedId }"
      @click="emit('select', comp.id!)"
    >
      <el-button link size="small" @click.stop="emit('toggle-visible', comp.id!)">
        <Icon :icon="comp.hidden ? 'ep:hide' : 'ep:view'" />
      </el-button>
      <el-button link size="small" @click.stop="emit('toggle-lock', comp.id!)">
        <Icon :icon="comp.locked ? 'ep:lock' : 'ep:unlock'" />
      </el-button>
      <span class="layer-name">{{ comp.title || comp.componentType }}</span>
      <div class="layer-actions">
        <el-button
          link
          size="small"
          @click.stop="handleMoveUp(index)"
          :disabled="index === 0"
        >
          <Icon icon="ep:arrow-up" />
        </el-button>
        <el-button
          link
          size="small"
          @click.stop="handleMoveDown(index)"
          :disabled="index === sortedComponents.length - 1"
        >
          <Icon icon="ep:arrow-down" />
        </el-button>
        <el-button
          link
          size="small"
          type="danger"
          @click.stop="emit('delete', comp.id!)"
        >
          <Icon icon="ep:delete" />
        </el-button>
      </div>
    </div>
    <div v-if="components.length === 0" class="empty-tip">暂无组件</div>
  </div>
</template>

<script setup lang="ts">
import type { ScreenComponentVO } from '@/api/databi/screen'

const props = defineProps<{
  components: ScreenComponentVO[]
  selectedId: number | null
}>()

const emit = defineEmits<{
  select: [id: number]
  'swap-z-index': [id1: number, id2: number]
  'toggle-visible': [id: number]
  'toggle-lock': [id: number]
  delete: [id: number]
}>()

const sortedComponents = computed(() =>
  [...props.components].sort((a, b) => (b.zIndex || 0) - (a.zIndex || 0))
)

const handleMoveUp = (index: number) => {
  if (index <= 0) return
  const current = sortedComponents.value[index]
  const target = sortedComponents.value[index - 1]
  emit('swap-z-index', current.id!, target.id!)
}

const handleMoveDown = (index: number) => {
  if (index >= sortedComponents.value.length - 1) return
  const current = sortedComponents.value[index]
  const target = sortedComponents.value[index + 1]
  emit('swap-z-index', current.id!, target.id!)
}
</script>

<style scoped lang="scss">
.layer-panel {
  padding: 8px;
  overflow-y: auto;
  height: 100%;
}
.layer-item {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 6px;
  cursor: pointer;
  border-radius: 4px;
  font-size: 12px;
  color: #ccc;

  &:hover { background: rgba(255, 255, 255, 0.05); }
  &.selected { background: rgba(64, 158, 255, 0.2); color: #fff; }

  .layer-name { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .layer-actions { display: flex; flex-shrink: 0; }
}
.empty-tip { text-align: center; color: #666; font-size: 12px; padding: 24px 0; }
</style>
