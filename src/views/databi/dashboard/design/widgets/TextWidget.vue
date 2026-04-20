<template>
  <div class="text-widget" :style="containerStyle">
    <!-- 滚动文字 -->
    <div v-if="isMarquee" class="marquee-wrap">
      <div class="marquee-inner" :style="{ animationDuration: marqueeSpeed + 's' }">
        {{ content }}
      </div>
    </div>
    <!-- 富文本 -->
    <div v-else-if="isRichText" class="rich-text" v-html="content"></div>
    <!-- 普通文本 -->
    <div v-else class="plain-text" :style="textStyle">{{ content }}</div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { DashboardWidget } from '@/databi-core/types'
import type { TextExtra } from '@/databi-core/types'

const props = defineProps<{ widget: DashboardWidget }>()
const extra = computed(() => props.widget.extra as TextExtra)
const isMarquee = computed(() => props.widget.type === 'text-marquee')
const isRichText = computed(() => props.widget.type === 'rich-text')
const content = computed(() => extra.value.content || '')
const marqueeSpeed = computed(() => Math.max(5, 80 - (extra.value.speed || 50) * 0.6))

const textStyle = computed(() => ({
  fontSize: (extra.value.fontSize || 14) + 'px',
  color: extra.value.fontColor || '#303133',
  fontWeight: extra.value.fontWeight || 'normal',
  textAlign: (extra.value.textAlign || 'left') as any,
  lineHeight: extra.value.lineHeight || 1.6,
  letterSpacing: (extra.value.letterSpacing || 0) + 'px',
  whiteSpace: 'pre-wrap' as const
}))

const containerStyle = computed(() => ({
  background: props.widget.style.bgColor || 'transparent',
  borderRadius: (props.widget.style.borderRadius || 0) + 'px',
  padding: (props.widget.style.padding || 8) + 'px',
}))
</script>

<style scoped>
.text-widget { width: 100%; height: 100%; overflow: hidden; box-sizing: border-box; }
.plain-text, .rich-text { width: 100%; height: 100%; overflow: auto; }

.marquee-wrap { overflow: hidden; white-space: nowrap; height: 100%; display: flex; align-items: center; }
.marquee-inner {
  display: inline-block;
  animation: marquee linear infinite;
  white-space: nowrap;
}
@keyframes marquee {
  from { transform: translateX(100%); }
  to { transform: translateX(-100%); }
}
</style>
