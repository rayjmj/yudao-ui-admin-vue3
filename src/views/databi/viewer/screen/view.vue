<template>
  <div
    class="screen-view"
    ref="screenContainerRef"
    :style="containerStyle"
  >
    <div v-loading="loading" class="screen-loading" v-if="loading" ></div>
    <el-empty v-if="!loading && !detail" description="大屏数据加载失败" />
    <div
      v-else-if="detail"
      class="screen-canvas"
      ref="canvasRef"
      :style="canvasStyle"
    >
      <div
        v-for="comp in components"
        :key="comp.id"
        class="screen-component"
        :style="getComponentStyle(comp)"
      >
        <DatabiEchart
          v-if="comp.componentType === 'chart' && comp.chartId && componentOptions[comp.chartId]"
          :option="componentOptions[comp.chartId]"
          height="100%"
          :loading="componentLoading[comp.chartId]"
          theme="dark"
        />
        <div
          v-else-if="comp.componentType === 'text'"
          class="screen-text"
          :style="comp.styleConfig"
          v-html="comp.config?.content"
        ></div>
        <el-image
          v-else-if="comp.componentType === 'image'"
          :src="comp.config?.imageUrl || comp.config?.url"
          :fit="comp.config?.objectFit || 'contain'"
          class="w-full h-full"
        />
        <div
          v-else-if="comp.componentType === 'video'"
          class="screen-video"
        >
          <video
            :src="comp.config?.videoUrl || comp.config?.url"
            :autoplay="comp.config?.autoplay !== false"
            :loop="comp.config?.loop !== false"
            :muted="comp.config?.muted !== false"
            :poster="comp.config?.poster"
            class="w-full h-full object-cover"
          ></video>
        </div>
        <iframe
          v-else-if="comp.componentType === 'iframe'"
          :src="comp.config?.iframeUrl"
          class="w-full h-full border-none"
          frameborder="0"
          allowfullscreen
        ></iframe>
        <div
          v-else-if="comp.componentType === 'decoration'"
          class="screen-decoration"
          :class="'deco-' + (comp.config?.decorationType || 'border-1')"
        ></div>
        <div
          v-else-if="comp.componentType === 'filter'"
          class="screen-filter"
        >
          <el-select
            v-if="comp.config?.filterType === 'select' || !comp.config?.filterType"
            :placeholder="comp.config?.placeholder || '请选择'"
            class="w-full"
            size="small"
          >
            <el-option
              v-for="opt in (comp.config?.options || [])"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
          <el-date-picker
            v-else-if="comp.config?.filterType === 'date'"
            type="date"
            :placeholder="comp.config?.placeholder || '请选择日期'"
            class="w-full"
            size="small"
          />
        </div>
        <div
          v-else-if="comp.componentType === 'tab'"
          class="screen-tab"
        >
          <el-tabs type="border-card" class="screen-tab-inner">
            <el-tab-pane
              v-for="tab in (comp.config?.tabs || [])"
              :key="tab.label"
              :label="tab.label"
            >
              <DatabiEchart
                v-if="tab.chartId && componentOptions[tab.chartId]"
                :option="componentOptions[tab.chartId]"
                height="100%"
                theme="dark"
              />
              <div v-else class="tab-placeholder">{{ tab.label }}</div>
            </el-tab-pane>
          </el-tabs>
        </div>
      </div>
    </div>

    <!-- 水印 -->
    <WatermarkLayer
      :enabled="detail?.screen?.watermarkEnabled ?? false"
    />
  </div>
</template>

<script lang="ts" setup>
import { ScreenApi, ScreenDetailVO, ScreenComponentVO } from '@/api/databi/screen'
import { ChartApi } from '@/api/databi/chart'
import DatabiEchart from '../../components/DatabiEchart.vue'
import WatermarkLayer from '../../components/WatermarkLayer.vue'

defineOptions({ name: 'DatabiViewerScreenView' })

const route = useRoute()

const loading = ref(true)
const detail = ref<ScreenDetailVO | null>(null)
const components = ref<ScreenComponentVO[]>([])
const componentOptions = ref<Record<number, any>>({})
const componentLoading = ref<Record<number, boolean>>({})
const screenContainerRef = ref<HTMLElement>()
const canvasRef = ref<HTMLElement>()
const scale = ref(1)
const scaleX = ref(1)
const scaleY = ref(1)
const isStretch = ref(false)

const canvasWidth = computed(() => detail.value?.screen?.canvasWidth || 1920)
const canvasHeight = computed(() => detail.value?.screen?.canvasHeight || 1080)

const containerStyle = computed(() => ({
  width: '100vw',
  height: '100vh',
  overflow: 'hidden',
  background: detail.value?.screen?.backgroundConfig?.color || '#0d1b2a',
  backgroundImage: detail.value?.screen?.backgroundConfig?.image
    ? `url(${detail.value.screen.backgroundConfig.image})`
    : 'none',
  backgroundSize: 'cover',
  backgroundPosition: 'center'
}))

const canvasStyle = computed(() => ({
  width: `${canvasWidth.value}px`,
  height: `${canvasHeight.value}px`,
  transform: isStretch.value
    ? `scale(${scaleX.value}, ${scaleY.value})`
    : `scale(${scale.value})`,
  transformOrigin: 'left top',
  position: 'relative' as const
}))

const getComponentStyle = (comp: ScreenComponentVO) => ({
  position: 'absolute' as const,
  left: `${comp.posX}px`,
  top: `${comp.posY}px`,
  width: `${comp.width}px`,
  height: `${comp.height}px`,
  zIndex: comp.zIndex || 1,
  transform: comp.rotation ? `rotate(${comp.rotation}deg)` : undefined,
  visibility: comp.hidden ? 'hidden' as const : 'visible' as const,
  ...(comp.styleConfig || {})
})

/** 计算缩放比例 */
const calculateScale = () => {
  const scaleMode = detail.value?.screen?.globalStyle?.scaleMode || 'fit'
  const vw = window.innerWidth
  const vh = window.innerHeight
  const cw = canvasWidth.value
  const ch = canvasHeight.value

  isStretch.value = false
  switch (scaleMode) {
    case 'fitWidth':
      scale.value = vw / cw
      break
    case 'fitHeight':
      scale.value = vh / ch
      break
    case 'full':
      scale.value = Math.min(vw / cw, vh / ch)
      break
    case 'stretch':
      isStretch.value = true
      scaleX.value = vw / cw
      scaleY.value = vh / ch
      break
    case 'fit':
    default:
      scale.value = Math.min(vw / cw, vh / ch)
      break
  }
}

/** 加载大屏数据 */
const loadScreen = async () => {
  const id = Number(route.query.id)
  if (!id) return
  loading.value = true
  try {
    detail.value = await ScreenApi.getScreenDetail(id)
    components.value = (detail.value.components || []).sort((a, b) => (a.ordinal || 0) - (b.ordinal || 0))
    calculateScale()
    await loadChartData()
  } finally {
    loading.value = false
  }
}

/** 加载图表数据 */
const loadChartData = async () => {
  // Collect all chart IDs: from chart components and from tab component's tabs
  const chartIds = new Set<number>()
  components.value.forEach((c) => {
    if (c.componentType === 'chart' && c.chartId) {
      chartIds.add(c.chartId)
    }
    if (c.componentType === 'tab' && c.config?.tabs) {
      (c.config.tabs as any[]).forEach((tab: any) => {
        if (tab.chartId) chartIds.add(tab.chartId)
      })
    }
  })

  const promises = [...chartIds].map(async (chartId) => {
    componentLoading.value[chartId] = true
    try {
      const chartData = await ChartApi.getChartData(chartId)
      componentOptions.value[chartId] = chartData.option || {}
    } catch {
      componentOptions.value[chartId] = {}
    } finally {
      componentLoading.value[chartId] = false
    }
  })
  await Promise.allSettled(promises)
}

const handleResize = () => {
  calculateScale()
}

onMounted(() => {
  loadScreen()
  window.addEventListener('resize', handleResize)
  // 不自动全屏，由用户通过按钮触发
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
})
</script>

<style lang="scss" scoped>
.screen-view {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 100;
  cursor: default;
}

.screen-loading {
  width: 100vw;
  height: 100vh;
}

.screen-component {
  overflow: hidden;
}

.screen-text {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
}

.screen-video {
  width: 100%;
  height: 100%;
}

.screen-decoration {
  width: 100%;
  height: 100%;
  box-sizing: border-box;

  &.deco-border-1 {
    border: 2px solid rgba(64, 158, 255, 0.6);
    border-radius: 4px;
    box-shadow: 0 0 10px rgba(64, 158, 255, 0.3) inset;
  }

  &.deco-border-2 {
    border: 2px solid rgba(103, 194, 58, 0.6);
    border-radius: 8px;
    box-shadow: 0 0 10px rgba(103, 194, 58, 0.3) inset;
  }

  &.deco-divider-h {
    border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  }

  &.deco-divider-v {
    border-right: 1px solid rgba(255, 255, 255, 0.2);
  }
}

.screen-filter {
  display: flex;
  align-items: center;
  padding: 0 8px;

  :deep(.el-select),
  :deep(.el-date-editor) {
    --el-fill-color-blank: transparent;
    --el-text-color-regular: #fff;
    --el-border-color: rgba(255, 255, 255, 0.3);
  }
}

.screen-tab {
  width: 100%;
  height: 100%;

  .screen-tab-inner {
    height: 100%;
    display: flex;
    flex-direction: column;
    background: transparent;
    border-color: rgba(255, 255, 255, 0.2);

    :deep(.el-tabs__content) {
      flex: 1;
      overflow: hidden;
    }

    :deep(.el-tab-pane) {
      height: 100%;
    }

    :deep(.el-tabs__header) {
      background: rgba(0, 0, 0, 0.3);
      border-color: rgba(255, 255, 255, 0.1);
    }

    :deep(.el-tabs__item) {
      color: rgba(255, 255, 255, 0.6);

      &.is-active {
        color: #fff;
        background: rgba(64, 158, 255, 0.2);
      }
    }
  }
}

.tab-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(255, 255, 255, 0.4);
  font-size: 14px;
}
</style>
