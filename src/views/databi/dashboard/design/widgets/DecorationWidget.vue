<template>
  <div class="decoration-widget" :style="style"></div>
</template>
<script setup lang="ts">
import { computed } from 'vue'
import type { DashboardWidget } from '@/databi-core/types'
const props = defineProps<{ widget: DashboardWidget }>()
const style = computed(() => {
  const s = props.widget.style
  const type = (props.widget.extra as any).decorationType || 'border-1'
  if (type === 'divider-h') return { width: '100%', height: '2px', background: s.borderColor || '#e8e8e8' }
  return { width: '100%', height: '100%', border: `2px solid ${s.borderColor || '#5470c6'}`, borderRadius: (s.borderRadius || 0) + 'px', background: s.bgColor || 'transparent' }
})
</script>
<style scoped>
.decoration-widget { box-sizing: border-box; }
</style>
