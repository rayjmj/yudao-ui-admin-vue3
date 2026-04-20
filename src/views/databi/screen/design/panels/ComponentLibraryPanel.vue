<template>
  <div style="padding:8px">
    <el-input v-model="keyword" placeholder="搜索组件..." size="small" prefix-icon="ep:search" clearable class="mb-2" />
    <div v-for="cat in filteredCategories" :key="cat.key" style="margin-bottom:12px">
      <div style="margin-bottom:6px;font-size:11px;font-weight:600;color:rgb(255 255 255 / 40%);text-transform:uppercase">{{ cat.label }}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px">
        <div v-for="item in cat.items" :key="item.type" class="comp-item" :title="item.label" @click="emit('add',item.type as any)">
          <el-icon :size="18"><component :is="item.icon" /></el-icon>
          <span>{{ item.label }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ref, computed } from 'vue'
import { getAllWidgetDefs } from '@/databi-core/registry/WidgetRegistry'
import { chartCategories } from '@/views/databi/components/chartTypeData'
import type { ScreenComponentType } from '@/databi-core/types'
const emit = defineEmits<{ add: [type: ScreenComponentType] }>()
const keyword = ref('')
const CATEGORY_LABELS:Record<string,string> = { chart:'图表', filter:'筛选器', media:'媒体', layout:'布局', decoration:'装饰', 'screen-only':'大屏专属' }
const allCategories = computed(() => {
  const defs = getAllWidgetDefs()
  const cats = ['chart','filter','media','layout','decoration','screen-only']
  const chartItems = chartCategories.flatMap(c=>c.types.map(t=>({ type:t.value, label:t.label, icon:'ep:histogram' })))
  return [
    { key:'chart', label:'图表', items: chartItems.slice(0,12) },
    ...cats.filter(k=>k!=='chart').map(k=>({ key:k, label:CATEGORY_LABELS[k], items:defs.filter(d=>d.category===k).map(d=>({ type:d.type, label:d.label, icon:d.icon })) })).filter(c=>c.items.length)
  ]
})
const filteredCategories = computed(()=>{
  if(!keyword.value) return allCategories.value
  const kw = keyword.value.toLowerCase()
  return allCategories.value.map(c=>({...c,items:c.items.filter(i=>i.label.toLowerCase().includes(kw))})).filter(c=>c.items.length)
})
</script>
<style scoped>
.comp-item {
  display: flex;
  padding: 6px 2px;
  font-size: 10px;
  color: rgb(255 255 255 / 65%);
  text-align: center;
  cursor: pointer;
  border-radius: 4px;
  flex-direction: column;
  align-items: center;
  gap: 3px
}

.comp-item:hover {
  background: rgb(84 112 198 / 30%)
}
</style>
