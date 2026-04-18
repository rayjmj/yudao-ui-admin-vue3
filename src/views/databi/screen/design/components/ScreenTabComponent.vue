<template>
  <div class="screen-tab-comp">
    <div class="tab-header">
      <div
        v-for="(tab, index) in tabs"
        :key="tab.name || index"
        class="tab-item"
        :class="{ active: activeIndex === index }"
        @click="switchTab(index)"
      >
        {{ tab.label || tab.name }}
      </div>
    </div>
    <div class="tab-content">
      <div
        v-for="(tab, index) in tabs"
        v-show="activeIndex === index"
        :key="tab.name || index"
        class="tab-pane"
      >
        <div
          v-if="tab.chartId"
          :ref="(el) => setChartRef(el, tab.chartId, index)"
          class="tab-chart"
        ></div>
        <div v-else class="tab-empty">
          <span>{{ tab.label || tab.name }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import * as echarts from 'echarts'
import { ChartApi } from '@/api/databi/chart'

defineOptions({ name: 'ScreenTabComponent' })

const props = defineProps<{
  component: any
}>()

const tabs = computed<any[]>(() => props.component?.config?.tabs || [])
const autoPlay = computed<boolean>(() => !!(props.component?.config?.autoCarousel ?? props.component?.config?.autoPlay))
const interval = computed<number>(() => props.component?.config?.carouselInterval || props.component?.config?.interval || 5)

const activeIndex = ref(0)
const chartInstances = new Map<string, echarts.ECharts>()
const chartRefs = new Map<string, HTMLElement>()

let autoPlayTimer: ReturnType<typeof setInterval> | null = null

const switchTab = (index: number) => {
  activeIndex.value = index
  nextTick(() => {
    const tab = tabs.value[index]
    if (tab?.chartId) {
      const key = `${tab.chartId}-${index}`
      const container = chartRefs.get(key)
      if (container) {
        const instance = chartInstances.get(key)
        if (instance) {
          instance.resize()
        } else {
          loadChart(tab.chartId, container, key)
        }
      }
    }
  })
}

const setChartRef = (el: any, chartId: number, index: number) => {
  if (!el || !chartId) return
  const key = `${chartId}-${index}`
  if (chartRefs.get(key) === el) return
  chartRefs.set(key, el as HTMLElement)
  if (activeIndex.value === index) {
    nextTick(() => loadChart(chartId, el as HTMLElement, key))
  }
}

const loadChart = async (chartId: number, container: HTMLElement, key: string) => {
  try {
    const res = await ChartApi.getChartData(chartId)
    let instance = chartInstances.get(key)
    if (!instance) {
      instance = echarts.init(container, 'dark')
      chartInstances.set(key, instance)
    }
    instance.setOption(res.option || {}, true)
  } catch {
    // silent fail
  }
}

const startAutoPlay = () => {
  if (!autoPlay.value || tabs.value.length < 2) return
  autoPlayTimer = setInterval(() => {
    activeIndex.value = (activeIndex.value + 1) % tabs.value.length
    nextTick(() => {
      const tab = tabs.value[activeIndex.value]
      if (tab?.chartId) {
        const key = `${tab.chartId}-${activeIndex.value}`
        const container = chartRefs.get(key)
        if (container) {
          const instance = chartInstances.get(key)
          if (instance) instance.resize()
          else loadChart(tab.chartId, container, key)
        }
      }
    })
  }, interval.value * 1000)
}

const stopAutoPlay = () => {
  if (autoPlayTimer) {
    clearInterval(autoPlayTimer)
    autoPlayTimer = null
  }
}

watch(
  () => [autoPlay.value, interval.value, tabs.value.length],
  () => {
    stopAutoPlay()
    startAutoPlay()
  }
)

onMounted(() => {
  startAutoPlay()
  if (tabs.value.length > 0) switchTab(0)
})

onUnmounted(() => {
  stopAutoPlay()
  chartInstances.forEach((instance) => instance.dispose())
  chartInstances.clear()
  chartRefs.clear()
})
</script>

<style scoped lang="scss">
.screen-tab-comp {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.tab-header {
  display: flex;
  align-items: center;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  flex-shrink: 0;
  padding: 0 4px;
  gap: 2px;
}

.tab-item {
  padding: 6px 14px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
  cursor: pointer;
  border-bottom: 2px solid transparent;
  transition: all 0.2s;
  white-space: nowrap;
  user-select: none;

  &:hover {
    color: rgba(255, 255, 255, 0.8);
  }

  &.active {
    color: #00d4ff;
    border-bottom-color: #00d4ff;
    font-weight: 500;
  }
}

.tab-content {
  flex: 1;
  overflow: hidden;
  position: relative;
}

.tab-pane {
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
}

.tab-chart {
  width: 100%;
  height: 100%;
}

.tab-empty {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(255, 255, 255, 0.25);
  font-size: 13px;
}
</style>
