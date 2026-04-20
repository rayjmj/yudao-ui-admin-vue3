<template>
  <div style="position:absolute;z-index:9999;pointer-events:none;inset:0">
    <div v-for="(g,i) in guidelines" :key="i" :style="g.type==='v'?{position:'absolute',top:0,bottom:0,left:g.pos+'px',width:'1px',background:'#ff4d4f'}:{position:'absolute',left:0,right:0,top:g.pos+'px',height:'1px',background:'#ff4d4f'}" ></div>
  </div>
</template>
<script setup lang="ts">
import type { GuideLine } from '@/databi-core/composables/useAlignment'
defineProps<{ guidelines: GuideLine[] }>()
</script>
