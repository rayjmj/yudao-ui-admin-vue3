<template>
  <div class="card-widget" :style="cardStyle">
    <div v-if="extra.title" class="card-title">{{ extra.title }}</div>
    <slot ></slot>
  </div>
</template>
<script setup lang="ts">
import { computed } from 'vue'
import type { DashboardWidget, CardBgExtra } from '@/databi-core/types'
const props = defineProps<{ widget: DashboardWidget }>()
const extra = computed(() => props.widget.extra as CardBgExtra)
const cardStyle = computed(() => ({
  width: '100%', height: '100%', boxSizing: 'border-box' as const,
  background: extra.value.bgColor || props.widget.style.bgColor || '#fff',
  borderRadius: (extra.value.radius || props.widget.style.borderRadius || 8) + 'px',
  border: extra.value.borderWidth ? `${extra.value.borderWidth}px solid ${extra.value.borderColor || '#e8e8e8'}` : 'none',
  boxShadow: extra.value.shadow || props.widget.style.shadow || '0 1px 4px rgba(0,0,0,0.08)',
  padding: '12px', display: 'flex', flexDirection: 'column' as const, gap: '8px'
}))
</script>
