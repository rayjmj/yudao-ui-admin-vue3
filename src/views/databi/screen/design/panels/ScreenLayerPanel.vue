<template>
  <div style="height:100%;padding:4px 0;overflow-y:auto">
    <div v-for="comp in reversed" :key="comp.id" class="layer-item" :class="{selected:selectedIds.includes(comp.id),hidden:comp.hidden,locked:comp.locked}" @click="emit('select',comp.id,false)">
      <span class="dh">⠿</span>
      <span class="title" :title="comp.title">{{ comp.title || comp.type }}</span>
      <el-icon class="act" :size="12" @click.stop="emit('toggleVisibility',comp.id)"><component :is="comp.hidden?'ep:hide':'ep:view'" /></el-icon>
      <el-icon class="act" :size="12" @click.stop="emit('lock',comp.id,!comp.locked)"><component :is="comp.locked?'ep:lock':'ep:unlock'" /></el-icon>
    </div>
    <div v-if="!components.length" style="padding:20px;font-size:12px;color:rgb(255 255 255 / 25%);text-align:center">画布为空</div>
  </div>
</template>
<script setup lang="ts">
import { computed } from 'vue'
import type { ScreenComponent } from '@/databi-core/types'
const props = defineProps<{ components:ScreenComponent[]; selectedIds:string[] }>()
const emit = defineEmits(['select','reorder','lock','toggleVisibility'])
const reversed = computed(()=>[...props.components].reverse())
</script>
<style scoped>
.layer-item {
  display: flex;
  padding: 5px 8px;
  margin: 0 4px;
  font-size: 12px;
  color: rgb(255 255 255 / 65%);
  cursor: pointer;
  border-radius: 3px;
  align-items: center;
  gap: 5px
}

.layer-item:hover {
  background: rgb(255 255 255 / 5%)
}

.layer-item.selected {
  color: #fff;
  background: rgb(84 112 198 / 30%)
}

.layer-item.hidden {
  opacity: 0.4
}

.dh {
  color: rgb(255 255 255 / 25%);
  cursor: grab
}

.title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1
}

.act {
  color: rgb(255 255 255 / 35%);
  cursor: pointer;
  flex-shrink: 0
}

.act:hover {
  color: #fff
}
</style>
