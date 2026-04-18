<template>
  <div class="screen-time-clock" :style="clockStyle">
    <span v-if="showIcon" class="clock-icon">
      <Icon icon="ep:clock" />
    </span>
    <span class="clock-text">{{ formatted }}</span>
  </div>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'

defineOptions({ name: 'ScreenTimeClock' })

const props = defineProps<{ component: any }>()

const formatString = computed(
  () => props.component?.config?.format || 'YYYY-MM-DD HH:mm:ss'
)
const showIcon = computed(() => props.component?.config?.showIcon !== false)

const now = ref(Date.now())
let timer: any = null

const formatted = computed(() => dayjs(now.value).format(formatString.value))

const clockStyle = computed(() => {
  const s = props.component?.styleConfig || {}
  return {
    fontSize: (s.fontSize || 24) + 'px',
    fontWeight: s.fontWeight || 'normal',
    color: s.color || '#ffffff',
    fontFamily: s.fontFamily || 'inherit',
    textAlign: s.textAlign || 'center',
    justifyContent:
      s.textAlign === 'left' ? 'flex-start' : s.textAlign === 'right' ? 'flex-end' : 'center'
  } as Record<string, string>
})

onMounted(() => {
  timer = setInterval(() => {
    now.value = Date.now()
  }, 1000)
})
onUnmounted(() => clearInterval(timer))
</script>

<style scoped lang="scss">
.screen-time-clock {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  height: 100%;
}

.clock-icon {
  display: flex;
  align-items: center;
}

.clock-text {
  font-variant-numeric: tabular-nums;
  letter-spacing: 1px;
}
</style>
