<template>
  <div class="screen-decoration" :style="{ color }">
    <svg width="100%" height="100%" viewBox="0 0 200 200" preserveAspectRatio="none" fill="none">
      <!-- ═══ 边框系列 ═══ -->
      <!-- board-1: 实线边框 -->
      <template v-if="type === 'board-1'">
        <rect x="1" y="1" width="198" height="198" :stroke="color" stroke-width="1" rx="4" />
      </template>

      <!-- board-2: 虚线边框 -->
      <template v-else-if="type === 'board-2'">
        <rect x="1" y="1" width="198" height="198" :stroke="color" stroke-width="1" rx="4" stroke-dasharray="6,3" />
      </template>

      <!-- board-3: 四角科技风 -->
      <template v-else-if="type === 'board-3'">
        <rect x="1" y="1" width="198" height="198" :stroke="color" stroke-width="1" opacity="0.3" />
        <path d="M0,0 L28,0 M0,0 L0,28" :stroke="color" stroke-width="3" />
        <path d="M200,0 L172,0 M200,0 L200,28" :stroke="color" stroke-width="3" />
        <path d="M0,200 L28,200 M0,200 L0,172" :stroke="color" stroke-width="3" />
        <path d="M200,200 L172,200 M200,200 L200,172" :stroke="color" stroke-width="3" />
      </template>

      <!-- board-4: 双层边框 -->
      <template v-else-if="type === 'board-4'">
        <rect x="1" y="1" width="198" height="198" :stroke="color" stroke-width="1" />
        <rect x="6" y="6" width="188" height="188" :stroke="color" stroke-width="0.5" opacity="0.5" />
      </template>

      <!-- board-5: 菱形切角 -->
      <template v-else-if="type === 'board-5'">
        <polygon points="12,0 188,0 200,12 200,188 188,200 12,200 0,188 0,12" :stroke="color" stroke-width="1.5" />
      </template>

      <!-- board-6: 顶部标题带 -->
      <template v-else-if="type === 'board-6'">
        <rect x="1" y="20" width="198" height="179" :stroke="color" stroke-width="1" />
        <rect x="0" y="0" width="120" height="24" :fill="color" opacity="0.2" />
        <rect x="0" y="0" width="120" height="24" :stroke="color" stroke-width="1" />
      </template>

      <!-- board-7: 渐变边框 -->
      <template v-else-if="type === 'board-7'">
        <defs>
          <linearGradient :id="`grad-${uid}`" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" :stop-color="color" stop-opacity="1" />
            <stop offset="50%" :stop-color="color" stop-opacity="0.3" />
            <stop offset="100%" :stop-color="color" stop-opacity="1" />
          </linearGradient>
        </defs>
        <rect x="1" y="1" width="198" height="198" :stroke="`url(#grad-${uid})`" stroke-width="2" />
      </template>

      <!-- board-8: 短角线（电影胶片风） -->
      <template v-else-if="type === 'board-8'">
        <path d="M0,10 L10,10 L10,0" :stroke="color" stroke-width="2" />
        <path d="M200,10 L190,10 L190,0" :stroke="color" stroke-width="2" />
        <path d="M0,190 L10,190 L10,200" :stroke="color" stroke-width="2" />
        <path d="M200,190 L190,190 L190,200" :stroke="color" stroke-width="2" />
      </template>

      <!-- board-9: 圆角带阴影 -->
      <template v-else-if="type === 'board-9'">
        <rect x="2" y="2" width="196" height="196" :fill="color" fill-opacity="0.04" rx="8" />
        <rect x="2" y="2" width="196" height="196" :stroke="color" stroke-width="1" rx="8" stroke-opacity="0.5" />
      </template>

      <!-- board-10: 左右竖线 -->
      <template v-else-if="type === 'board-10'">
        <line x1="2" y1="0" x2="2" y2="200" :stroke="color" stroke-width="3" />
        <line x1="198" y1="0" x2="198" y2="200" :stroke="color" stroke-width="3" />
      </template>

      <!-- ═══ 装饰系列（动画） ═══ -->
      <!-- deco-1: 旋转扫描线 -->
      <template v-else-if="type === 'deco-1'">
        <circle cx="100" cy="100" r="80" :stroke="color" stroke-width="1" opacity="0.3" />
        <circle cx="100" cy="100" r="60" :stroke="color" stroke-width="1" opacity="0.2" />
        <path d="M100,100 L180,100 A80,80 0 0,1 157,157 Z" :fill="color" opacity="0.2">
          <animateTransform attributeName="transform" type="rotate" from="0 100 100" to="360 100 100" dur="4s" repeatCount="indefinite" />
        </path>
      </template>

      <!-- deco-2: 呼吸圆点 -->
      <template v-else-if="type === 'deco-2'">
        <circle cx="100" cy="100" r="20" :fill="color" opacity="0.8">
          <animate attributeName="r" values="20;30;20" dur="2s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.8;0.3;0.8" dur="2s" repeatCount="indefinite" />
        </circle>
        <circle cx="100" cy="100" r="6" :fill="color" />
      </template>

      <!-- deco-3: 横向流光 -->
      <template v-else-if="type === 'deco-3'">
        <line x1="0" y1="100" x2="200" y2="100" :stroke="color" stroke-width="1" opacity="0.3" />
        <circle cx="0" cy="100" r="4" :fill="color">
          <animate attributeName="cx" values="0;200;0" dur="3s" repeatCount="indefinite" />
        </circle>
      </template>

      <!-- deco-4: 六边形 -->
      <template v-else-if="type === 'deco-4'">
        <polygon points="100,20 170,60 170,140 100,180 30,140 30,60" :stroke="color" stroke-width="1.5" fill="none" />
        <polygon points="100,40 150,70 150,130 100,160 50,130 50,70" :stroke="color" stroke-width="1" opacity="0.5" />
      </template>

      <!-- deco-5: 雷达扫描 -->
      <template v-else-if="type === 'deco-5'">
        <circle cx="100" cy="100" r="90" :stroke="color" stroke-width="1" opacity="0.3" fill="none" />
        <circle cx="100" cy="100" r="60" :stroke="color" stroke-width="1" opacity="0.2" fill="none" />
        <circle cx="100" cy="100" r="30" :stroke="color" stroke-width="1" opacity="0.15" fill="none" />
        <line x1="100" y1="100" x2="190" y2="100" :stroke="color" stroke-width="2">
          <animateTransform attributeName="transform" type="rotate" from="0 100 100" to="360 100 100" dur="3s" repeatCount="indefinite" />
        </line>
      </template>

      <!-- ═══ 分割线系列 ═══ -->
      <!-- divider-h: 横向渐变分割线 -->
      <template v-else-if="type === 'divider-h'">
        <defs>
          <linearGradient :id="`dh-${uid}`" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" :stop-color="color" stop-opacity="0" />
            <stop offset="50%" :stop-color="color" stop-opacity="1" />
            <stop offset="100%" :stop-color="color" stop-opacity="0" />
          </linearGradient>
        </defs>
        <line x1="0" y1="100" x2="200" y2="100" :stroke="`url(#dh-${uid})`" stroke-width="2" />
      </template>

      <!-- divider-v: 纵向渐变分割线 -->
      <template v-else-if="type === 'divider-v'">
        <defs>
          <linearGradient :id="`dv-${uid}`" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" :stop-color="color" stop-opacity="0" />
            <stop offset="50%" :stop-color="color" stop-opacity="1" />
            <stop offset="100%" :stop-color="color" stop-opacity="0" />
          </linearGradient>
        </defs>
        <line x1="100" y1="0" x2="100" y2="200" :stroke="`url(#dv-${uid})`" stroke-width="2" />
      </template>

      <!-- fallback -->
      <template v-else>
        <rect x="1" y="1" width="198" height="198" :stroke="color" stroke-width="1" rx="4" />
      </template>
    </svg>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'ScreenDecorationComponent' })

const props = defineProps<{ component: any }>()

const uid = Math.random().toString(36).slice(2, 8)

const type = computed(() => {
  const t = props.component?.config?.decorationType || props.component?.config?.decorType || 'board-1'
  // 兼容旧命名
  if (t === 'border-1') return 'board-1'
  if (t === 'border-2') return 'board-3'
  if (t === 'border-3') return 'board-4'
  return t
})
const color = computed(
  () => props.component?.config?.color || props.component?.styleConfig?.color || '#00d4ff'
)
</script>

<style scoped lang="scss">
.screen-decoration {
  width: 100%;
  height: 100%;
  pointer-events: none;
}
</style>
