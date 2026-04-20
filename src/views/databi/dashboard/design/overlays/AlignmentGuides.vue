<template>
  <div class="alignment-guides" aria-hidden="true">
    <div
      v-for="(g, i) in guidelines"
      :key="i"
      :class="['guide-line', g.type === 'v' ? 'guide-v' : 'guide-h']"
      :style="g.type === 'v' ? { left: g.pos + 'px' } : { top: g.pos + 'px' }"
    ></div>
  </div>
</template>

<script setup lang="ts">
import type { GuideLine } from '@/databi-core/composables/useAlignment'
defineProps<{ guidelines: GuideLine[] }>()
</script>

<style scoped>
.alignment-guides {
  position: absolute;
  z-index: 999;
  pointer-events: none;
  inset: 0;
}

.guide-line {
  position: absolute;
  background: #ff4d4f;
}

.guide-v {
  top: 0; bottom: 0;
  width: 1px;
}

.guide-h { right: 0;
  left: 0;
  height: 1px;
}
</style>
