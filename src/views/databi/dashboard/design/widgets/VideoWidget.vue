<template>
  <video :src="(widget.extra as any).url" :autoplay="(widget.extra as any).autoplay" :loop="(widget.extra as any).loop" :muted="(widget.extra as any).muted ?? true" :controls="(widget.extra as any).controls !== false" style="width:100%;height:100%;object-fit:cover" ></video>
</template>
<script setup lang="ts">
import type { DashboardWidget } from '@/databi-core/types'
defineProps<{ widget: DashboardWidget }>()
</script>
