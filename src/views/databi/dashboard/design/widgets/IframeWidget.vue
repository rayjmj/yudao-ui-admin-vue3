<template>
  <iframe :src="(widget.extra as any).url" style="width:100%;height:100%;border:none;" sandbox="allow-scripts allow-same-origin allow-forms" ></iframe>
</template>
<script setup lang="ts">
import type { DashboardWidget } from '@/databi-core/types'
defineProps<{ widget: DashboardWidget }>()
</script>
