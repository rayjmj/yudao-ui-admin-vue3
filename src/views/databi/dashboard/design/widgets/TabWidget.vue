<template>
  <div class="tab-widget">
    <el-tabs v-model="activeTab" type="card" @tab-change="onTabChange">
      <el-tab-pane
        v-for="(tab, index) in tabs"
        :key="index"
        :label="tab.label || `标签${index + 1}`"
        :name="String(index)"
      >
        <div class="tab-content">
          <!-- Chart content -->
          <div
            v-if="tab.chartId"
            :ref="(el) => setChartRef(el, index)"
            class="tab-chart-container"
          ></div>
          <!-- Text content -->
          <div v-else-if="tab.textContent" class="tab-text-content">
            {{ tab.textContent }}
          </div>
          <!-- Empty -->
          <div v-else class="tab-empty">
            <el-empty description="暂无内容" :image-size="60"/>
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import * as echarts from 'echarts'
import { ChartApi } from '@/api/databi/chart'

defineOptions({ name: 'DatabiTabWidget' })

const props = defineProps<{ widget: any }>()

interface TabItem {
  label: string
  chartId?: number
  textContent?: string
}

const tabs = computed<TabItem[]>(() => props.widget?.config?.tabs || [
  { label: '标签1' },
  { label: '标签2' }
])

const autoCarousel = computed<boolean>(() => !!(props.widget?.config?.autoCarousel ?? props.widget?.config?.autoPlay))
const carouselInterval = computed<number>(() => {
  const val = props.widget?.config?.carouselInterval ?? props.widget?.config?.interval
  if (!val) return 5
  // If value > 100, assume it's in ms (legacy), convert to seconds
  return val > 100 ? val / 1000 : val
})

const activeTab = ref<string>('0')

// Map from index -> echarts instance
const chartInstances = new Map<number, echarts.ECharts>()
// Map from index -> chart dom element
const chartRefs = new Map<number, HTMLElement>()
// Track which charts have been loaded
const loadedCharts = new Set<number>()

let carouselTimer: ReturnType<typeof setInterval> | null = null

function setChartRef(el: any, index: number) {
  if (el instanceof HTMLElement) {
    chartRefs.set(index, el)
  }
}

async function loadChartForTab(tab: TabItem, index: number) {
  if (!tab.chartId || loadedCharts.has(index)) return
  const domEl = chartRefs.get(index)
  if (!domEl) return

  loadedCharts.add(index)

  try {
    const data: any = await ChartApi.getChartData(tab.chartId)
    const option = data?.option || {}

    let instance = chartInstances.get(index)
    if (!instance) {
      instance = echarts.init(domEl)
      chartInstances.set(index, instance)
    }
    instance.setOption(option)
  } catch (_) {
    loadedCharts.delete(index)
  }
}

async function onTabChange(tabName: string) {
  await nextTick()
  const index = Number(tabName)
  const tab = tabs.value[index]
  if (tab) {
    await loadChartForTab(tab, index)
    // Resize existing chart when tab becomes visible
    const instance = chartInstances.get(index)
    instance?.resize()
  }
}

function startCarousel() {
  if (!autoCarousel.value || tabs.value.length < 2) return
  carouselTimer = setInterval(() => {
    const current = Number(activeTab.value)
    const next = (current + 1) % tabs.value.length
    activeTab.value = String(next)
    onTabChange(activeTab.value)
  }, carouselInterval.value * 1000)
}

function stopCarousel() {
  if (carouselTimer !== null) {
    clearInterval(carouselTimer)
    carouselTimer = null
  }
}

onMounted(async () => {
  await nextTick()
  // Load first tab chart
  const firstTab = tabs.value[0]
  if (firstTab) {
    await loadChartForTab(firstTab, 0)
  }
  startCarousel()
})

onUnmounted(() => {
  stopCarousel()
  chartInstances.forEach((instance) => instance.dispose())
  chartInstances.clear()
})

watch(
  () => props.widget?.config,
  async () => {
    stopCarousel()
    loadedCharts.clear()
    chartInstances.forEach((instance) => instance.dispose())
    chartInstances.clear()
    activeTab.value = '0'
    await nextTick()
    const firstTab = tabs.value[0]
    if (firstTab) {
      await loadChartForTab(firstTab, 0)
    }
    startCarousel()
  },
  { deep: true }
)
</script>

<style scoped lang="scss">
.tab-widget {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;

  :deep(.el-tabs) {
    flex: 1;
    display: flex;
    flex-direction: column;
  }

  :deep(.el-tabs__content) {
    flex: 1;
    overflow: auto;
  }

  :deep(.el-tab-pane) {
    height: 100%;
  }
}

.tab-content {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.tab-chart-container {
  flex: 1;
  min-height: 200px;
  width: 100%;
}

.tab-text-content {
  padding: 12px;
  font-size: 14px;
  color: #606266;
  line-height: 1.7;
  white-space: pre-wrap;
}

.tab-empty {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
