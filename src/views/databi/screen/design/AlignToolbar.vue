<template>
  <div class="align-toolbar" v-if="selectedComponents.length >= 2">
    <el-tooltip content="左对齐"><el-button size="small" @click="handleAlign('left')"><Icon icon="ep:d-arrow-left" /></el-button></el-tooltip>
    <el-tooltip content="水平居中"><el-button size="small" @click="handleAlign('centerH')">&#8660;</el-button></el-tooltip>
    <el-tooltip content="右对齐"><el-button size="small" @click="handleAlign('right')"><Icon icon="ep:d-arrow-right" /></el-button></el-tooltip>
    <el-divider direction="vertical" />
    <el-tooltip content="顶对齐"><el-button size="small" @click="handleAlign('top')"><Icon icon="ep:top" /></el-button></el-tooltip>
    <el-tooltip content="垂直居中"><el-button size="small" @click="handleAlign('centerV')">&#8661;</el-button></el-tooltip>
    <el-tooltip content="底对齐"><el-button size="small" @click="handleAlign('bottom')"><Icon icon="ep:bottom" /></el-button></el-tooltip>
  </div>
</template>

<script setup lang="ts">
import type { ScreenComponentVO } from '@/api/databi/screen'

const props = defineProps<{
  selectedComponents: ScreenComponentVO[]
}>()

const emit = defineEmits<{
  align: [data: { type: string; components: ScreenComponentVO[] }]
}>()

const handleAlign = (type: string) => {
  const comps = props.selectedComponents
  if (comps.length < 2) return

  const updated = comps.map((c) => ({ ...c }))

  switch (type) {
    case 'left': {
      const minX = Math.min(...comps.map((c) => c.posX))
      updated.forEach((c) => (c.posX = minX))
      break
    }
    case 'right': {
      const maxRight = Math.max(...comps.map((c) => c.posX + c.width))
      updated.forEach((c) => (c.posX = maxRight - c.width))
      break
    }
    case 'centerH': {
      const minX = Math.min(...comps.map((c) => c.posX))
      const maxRight = Math.max(...comps.map((c) => c.posX + c.width))
      const centerX = (minX + maxRight) / 2
      updated.forEach((c) => (c.posX = centerX - c.width / 2))
      break
    }
    case 'top': {
      const minY = Math.min(...comps.map((c) => c.posY))
      updated.forEach((c) => (c.posY = minY))
      break
    }
    case 'bottom': {
      const maxBottom = Math.max(...comps.map((c) => c.posY + c.height))
      updated.forEach((c) => (c.posY = maxBottom - c.height))
      break
    }
    case 'centerV': {
      const minY = Math.min(...comps.map((c) => c.posY))
      const maxBottom = Math.max(...comps.map((c) => c.posY + c.height))
      const centerY = (minY + maxBottom) / 2
      updated.forEach((c) => (c.posY = centerY - c.height / 2))
      break
    }
  }

  emit('align', { type, components: updated })
}
</script>

<style scoped lang="scss">
.align-toolbar {
  position: absolute;
  top: 28px;
  left: 12px;
  z-index: 20;
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 4px 8px;
  background: rgba(37, 37, 54, 0.9);
  border-radius: 6px;
  backdrop-filter: blur(8px);
}
</style>
