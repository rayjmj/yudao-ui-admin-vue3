<template>
  <div class="share-page">
    <!-- 需要密码 -->
    <div v-if="needPassword" class="password-box">
      <el-card class="password-card">
        <h3>此分享链接需要密码</h3>
        <el-input
          v-model="password"
          type="password"
          placeholder="请输入密码"
          @keyup.enter="handleAccess"
          class="mb-16px"
        />
        <el-button type="primary" @click="handleAccess" :loading="accessing" class="w-full">
          验证
        </el-button>
      </el-card>
    </div>

    <!-- 错误状态 -->
    <div v-else-if="error" class="error-box">
      <el-result icon="error" :title="error" sub-title="请检查链接是否正确或已过期">
        <template #extra>
          <el-button @click="goHome">返回首页</el-button>
        </template>
      </el-result>
    </div>

    <!-- 分享内容 -->
    <div v-else-if="resourceData" class="share-content">
      <!-- 仪表盘预览 -->
      <div v-if="resourceData.type === 'dashboard'" class="share-dashboard">
        <div class="share-grid">
          <div
            v-for="w in nonFilterWidgets"
            :key="w.id"
            class="share-widget"
            :style="getWidgetStyle(w)"
          >
            <div class="widget-title" v-if="w.title">{{ w.title }}</div>
            <div class="widget-body">
              <!-- 图表组件 -->
              <template v-if="w.widgetType === 'chart'">
                <div v-if="widgetLoading[w.id]" class="widget-loading">
                  <el-icon class="is-loading"><Loading /></el-icon>
                  <span>加载中...</span>
                </div>
                <div v-else-if="widgetError[w.id]" class="widget-error">
                  <el-icon><Warning /></el-icon>
                  <span>{{ widgetError[w.id] }}</span>
                </div>
                <div v-else :ref="(el) => setChartRef(el, w.id)" class="chart-container"></div>
              </template>
              <!-- 文本组件 -->
              <div
                v-else-if="w.widgetType === 'text'"
                class="text-widget"
                :style="getTextStyle(w)"
                v-html="w.config?.content || ''"
              ></div>
              <!-- 图片组件 -->
              <div v-else-if="w.widgetType === 'image'" class="image-widget">
                <img v-if="w.config?.imageUrl" :src="w.config.imageUrl" class="widget-image" />
                <div v-else class="image-placeholder">无图片</div>
              </div>
              <!-- 过滤器组件 -->
              <div v-else-if="w.widgetType === 'filter'" class="filter-widget">
                <el-select
                  v-if="w.config?.type === 'select'"
                  clearable
                  size="small"
                  placeholder="请选择"
                >
                  <el-option
                    v-for="opt in (w.config?.options || [])"
                    :key="opt"
                    :label="opt"
                    :value="opt"
                  />
                </el-select>
                <el-date-picker
                  v-else-if="w.config?.type === 'date'"
                  type="date"
                  size="small"
                  placeholder="选择日期"
                />
                <el-date-picker
                  v-else-if="w.config?.type === 'daterange'"
                  type="daterange"
                  size="small"
                />
                <el-input v-else size="small" clearable placeholder="请输入" />
              </div>
              <!-- 其他组件 -->
              <div v-else class="unknown-widget">{{ w.widgetType }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 大屏预览 -->
      <div v-else class="share-screen" ref="screenContainerRef">
        <div class="screen-canvas" :style="screenCanvasStyle">
          <div
            v-for="comp in (resourceData.components || [])"
            :key="comp.id"
            class="screen-comp-wrapper"
            :style="getCompStyle(comp)"
          >
            <!-- 图表组件 -->
            <template v-if="comp.componentType === 'chart'">
              <div v-if="compLoading[comp.id]" class="comp-loading">
                <el-icon class="is-loading"><Loading /></el-icon>
              </div>
              <div v-else-if="compError[comp.id]" class="comp-error">{{ compError[comp.id] }}</div>
              <div v-else :ref="(el) => setScreenChartRef(el, comp.id)" class="comp-chart"></div>
            </template>
            <!-- 文本组件 -->
            <div
              v-else-if="comp.componentType === 'text'"
              class="screen-text-comp"
              :style="getScreenTextStyle(comp)"
            >
              {{ comp.config?.content || '文本' }}
            </div>
            <!-- 装饰组件 -->
            <div v-else-if="comp.componentType === 'decoration'" class="screen-decoration">
              <svg width="100%" height="100%" viewBox="0 0 200 200" preserveAspectRatio="none">
                <template v-if="(comp.config?.decorType || 'tech-border') === 'tech-border'">
                  <rect x="2" y="2" width="196" height="196" fill="none" :stroke="comp.styleConfig?.color || '#00d4ff'" stroke-width="1" rx="4" />
                  <line x1="0" y1="0" x2="30" y2="0" :stroke="comp.styleConfig?.color || '#00d4ff'" stroke-width="3" />
                  <line x1="0" y1="0" x2="0" y2="30" :stroke="comp.styleConfig?.color || '#00d4ff'" stroke-width="3" />
                  <line x1="200" y1="0" x2="170" y2="0" :stroke="comp.styleConfig?.color || '#00d4ff'" stroke-width="3" />
                  <line x1="200" y1="0" x2="200" y2="30" :stroke="comp.styleConfig?.color || '#00d4ff'" stroke-width="3" />
                  <line x1="0" y1="200" x2="30" y2="200" :stroke="comp.styleConfig?.color || '#00d4ff'" stroke-width="3" />
                  <line x1="0" y1="200" x2="0" y2="170" :stroke="comp.styleConfig?.color || '#00d4ff'" stroke-width="3" />
                  <line x1="200" y1="200" x2="170" y2="200" :stroke="comp.styleConfig?.color || '#00d4ff'" stroke-width="3" />
                  <line x1="200" y1="200" x2="200" y2="170" :stroke="comp.styleConfig?.color || '#00d4ff'" stroke-width="3" />
                </template>
                <template v-else-if="(comp.config?.decorType) === 'circle-ring'">
                  <circle cx="100" cy="100" r="90" fill="none" :stroke="comp.styleConfig?.color || '#00d4ff'" stroke-width="2" stroke-dasharray="8,4" />
                  <circle cx="100" cy="100" r="70" fill="none" :stroke="comp.styleConfig?.color || '#00d4ff'" stroke-width="1" opacity="0.5" />
                </template>
                <template v-else>
                  <line x1="0" y1="100" x2="200" y2="100" :stroke="comp.styleConfig?.color || '#00d4ff'" stroke-width="1" stroke-dasharray="6,3" />
                </template>
              </svg>
            </div>
            <!-- 图片组件 -->
            <img v-else-if="comp.componentType === 'image'" :src="comp.config?.imageUrl" class="comp-image" />
          </div>
        </div>
      </div>
    </div>

    <!-- 加载中 -->
    <div v-else class="loading-box" v-loading="true"></div>
  </div>
</template>

<script lang="ts" setup>
import * as echarts from 'echarts'
import { ShareApi } from '@/api/databi/share'
import { ChartApi } from '@/api/databi/chart'
import { Loading, Warning } from '@element-plus/icons-vue'

defineOptions({ name: 'DatabiShare' })

const route = useRoute()
const router = useRouter()

const token = ref('')
const password = ref('')
const needPassword = ref(false)
const error = ref('')
const accessing = ref(false)
const resourceData = ref<any>(null)

// Dashboard widget state
const widgetLoading = ref<Record<string | number, boolean>>({})
const widgetError = ref<Record<string | number, string>>({})
const chartRefs = ref<Record<string | number, HTMLDivElement>>({})
const chartInstances: Record<string | number, echarts.ECharts> = {}

// Screen component state
const compLoading = ref<Record<string | number, boolean>>({})
const compError = ref<Record<string | number, string>>({})
const screenChartRefs = ref<Record<string | number, HTMLDivElement>>({})
const screenChartInstances: Record<string | number, echarts.ECharts> = {}

// Screen scaling
const screenContainerRef = ref<HTMLDivElement>()
const screenScale = ref(1)

// Track ResizeObservers for cleanup
const resizeObservers: ResizeObserver[] = []

/** 返回首页 */
const goHome = () => {
  router.push('/')
}

/** Non-filter widgets for dashboard */
const nonFilterWidgets = computed(() => {
  if (!resourceData.value?.widgets) return []
  return resourceData.value.widgets.filter((w: any) => w.widgetType !== 'filter')
})

/** Widget grid style */
const getWidgetStyle = (widget: any) => ({
  gridColumn: `${(widget.gridX || 0) + 1} / span ${widget.gridW || 6}`,
  gridRow: `${(widget.gridY || 0) + 1} / span ${widget.gridH || 4}`
})

/** Text widget style */
const getTextStyle = (widget: any) => {
  const s = widget?.styleConfig || {}
  return {
    fontSize: (s.fontSize || 14) + 'px',
    color: s.color || '#333',
    textAlign: s.textAlign || 'left',
    lineHeight: 1.6
  }
}

/** Screen canvas style */
const screenCanvasStyle = computed(() => {
  if (!resourceData.value) return {}
  const bg = resourceData.value.backgroundConfig || {}
  const style: Record<string, any> = {
    width: (resourceData.value.canvasWidth || 1920) + 'px',
    height: (resourceData.value.canvasHeight || 1080) + 'px',
    transform: `scale(${screenScale.value})`,
    transformOrigin: 'top left',
    position: 'relative' as const
  }
  if (bg.type === 'image' && (bg.imageUrl || bg.bgImage)) {
    style.backgroundImage = `url(${bg.imageUrl || bg.bgImage})`
    style.backgroundSize = bg.bgFitMode || 'cover'
    style.backgroundRepeat = 'no-repeat'
    style.backgroundPosition = 'center'
    style.backgroundColor = bg.color || bg.bgColor || '#0d1b2a'
  } else if (bg.type === 'gradient') {
    const angle = bg.gradientAngle || '180deg'
    const from = bg.gradientFrom || '#0d1b2a'
    const to = bg.gradientTo || '#1b2838'
    style.background = `linear-gradient(${angle}, ${from}, ${to})`
  } else {
    style.backgroundColor = bg.color || bg.bgColor || '#0d1b2a'
  }
  return style
})

/** Screen component absolute style */
const getCompStyle = (comp: any) => ({
  position: 'absolute' as const,
  left: comp.posX + 'px',
  top: comp.posY + 'px',
  width: comp.width + 'px',
  height: comp.height + 'px',
  transform: comp.rotation ? `rotate(${comp.rotation}deg)` : undefined,
  zIndex: comp.zIndex || 0
})

/** Screen text style */
const getScreenTextStyle = (comp: any) => {
  const s = comp?.styleConfig || {}
  return {
    fontSize: (s.fontSize || 24) + 'px',
    color: s.color || '#fff',
    fontWeight: s.fontWeight || 'normal',
    textAlign: s.textAlign || 'center',
    lineHeight: 1.4,
    textShadow: s.shadow ? `0 0 10px ${s.color || '#fff'}` : 'none'
  }
}

/** Set chart ref for dashboard widget */
const setChartRef = (el: any, id: string | number) => {
  if (el) {
    chartRefs.value[id] = el as HTMLDivElement
  }
}

/** Set chart ref for screen component */
const setScreenChartRef = (el: any, id: string | number) => {
  if (el) {
    screenChartRefs.value[id] = el as HTMLDivElement
  }
}

/** Load chart data for a dashboard widget */
const loadWidgetChart = async (widget: any) => {
  if (!widget.chartId) return
  widgetLoading.value[widget.id] = true
  widgetError.value[widget.id] = ''
  try {
    const res = await ChartApi.getChartData(widget.chartId)
    await nextTick()
    const el = chartRefs.value[widget.id]
    if (el) {
      if (!chartInstances[widget.id]) {
        chartInstances[widget.id] = echarts.init(el)
        const observer = new ResizeObserver(() => chartInstances[widget.id]?.resize())
        observer.observe(el)
        resizeObservers.push(observer)
      }
      chartInstances[widget.id].setOption(res.option || {}, true)
    }
  } catch (e: any) {
    widgetError.value[widget.id] = e.message || '加载失败'
  } finally {
    widgetLoading.value[widget.id] = false
  }
}

/** Load chart data for a screen component */
const loadScreenChart = async (comp: any) => {
  if (!comp.chartId) return
  compLoading.value[comp.id] = true
  compError.value[comp.id] = ''
  try {
    const res = await ChartApi.getChartData(comp.chartId)
    await nextTick()
    const el = screenChartRefs.value[comp.id]
    if (el) {
      if (!screenChartInstances[comp.id]) {
        screenChartInstances[comp.id] = echarts.init(el, 'dark')
        const observer = new ResizeObserver(() => screenChartInstances[comp.id]?.resize())
        observer.observe(el)
        resizeObservers.push(observer)
      }
      screenChartInstances[comp.id].setOption(res.option || {}, true)
    }
  } catch (e: any) {
    compError.value[comp.id] = e.message || '加载失败'
  } finally {
    compLoading.value[comp.id] = false
  }
}

/** Calculate screen scale to fit viewport */
const calcScreenScale = () => {
  const data = resourceData.value
  if (!data) return
  const cw = data.canvasWidth || 1920
  const ch = data.canvasHeight || 1080
  const mode = data.backgroundConfig?.scaleMode || 'fit'
  const sw = window.innerWidth / cw
  const sh = window.innerHeight / ch
  if (mode === 'fill') {
    screenScale.value = Math.max(sw, sh)
  } else if (mode === 'none') {
    screenScale.value = 1
  } else {
    screenScale.value = Math.min(sw, sh)
  }
}

/** Initialize content after resource data is loaded */
const initContent = async () => {
  const data = resourceData.value
  if (!data) return

  if (data.type === 'dashboard') {
    const chartWidgets = (data.widgets || []).filter(
      (w: any) => w.widgetType === 'chart' && w.chartId
    )
    // Wait for DOM to render widget containers
    await nextTick()
    // Load all chart widgets in parallel
    await Promise.all(chartWidgets.map((w: any) => loadWidgetChart(w)))
  } else {
    // Screen type
    calcScreenScale()
    window.addEventListener('resize', calcScreenScale)
    const chartComps = (data.components || []).filter(
      (c: any) => c.componentType === 'chart' && c.chartId
    )
    await nextTick()
    await Promise.all(chartComps.map((c: any) => loadScreenChart(c)))
  }
}

/** 密码验证访问 */
const handleAccess = async () => {
  accessing.value = true
  try {
    const res = await ShareApi.accessShareLink({
      token: token.value,
      password: password.value || undefined
    })
    if (res) {
      resourceData.value = res
      needPassword.value = false
      await initContent()
    }
  } catch (e: any) {
    if (e.message?.includes('密码')) {
      error.value = ''
    } else {
      error.value = e.message || '访问失败'
    }
  } finally {
    accessing.value = false
  }
}

/** 初始化 */
onMounted(async () => {
  token.value = (route.params.token as string) || (route.query.token as string) || ''
  if (!token.value) {
    error.value = '无效的分享链接'
    return
  }
  try {
    const res = await ShareApi.accessShareLink({ token: token.value })
    resourceData.value = res
    await initContent()
  } catch (e: any) {
    if (e.code === 1_042_007_002) {
      needPassword.value = true
    } else {
      error.value = e.message || '分享链接无效或已过期'
    }
  }
})

onUnmounted(() => {
  // Disconnect all ResizeObservers
  resizeObservers.forEach((obs) => obs.disconnect())
  // Dispose all dashboard chart instances
  Object.values(chartInstances).forEach((inst) => inst?.dispose())
  // Dispose all screen chart instances
  Object.values(screenChartInstances).forEach((inst) => inst?.dispose())
  window.removeEventListener('resize', calcScreenScale)
})
</script>

<style scoped lang="scss">
.share-page {
  min-height: 100vh;
  background: #f0f2f5;
}

.password-box {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
}

.password-card {
  width: 400px;
  text-align: center;

  h3 {
    margin-bottom: 20px;
  }
}

.error-box {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
}

.loading-box {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
}

.share-dashboard {
  min-height: 100vh;
  padding: 16px;
}

.share-grid {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  grid-auto-rows: 60px;
  gap: 8px;
}

.share-widget {
  background: #fff;
  border-radius: 6px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  display: flex;
  flex-direction: column;

  .widget-title {
    padding: 8px 12px;
    font-size: 13px;
    font-weight: 600;
    color: #333;
    border-bottom: 1px solid #f5f5f5;
    flex-shrink: 0;
  }

  .widget-body {
    flex: 1;
    overflow: hidden;
    position: relative;
    min-height: 0;
  }
}

.chart-container {
  width: 100%;
  height: 100%;
}

.widget-loading,
.widget-error {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 100%;
  font-size: 13px;
  color: #999;
}

.widget-error {
  color: var(--el-color-danger);
}

.text-widget {
  width: 100%;
  height: 100%;
  overflow: auto;
  padding: 8px 12px;
  box-sizing: border-box;
}

.image-widget {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.widget-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.image-placeholder {
  color: #c0c4cc;
  font-size: 13px;
}

.filter-widget {
  padding: 8px 12px;
  display: flex;
  align-items: center;
}

.unknown-widget {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #ccc;
  font-size: 12px;
}

/* Screen styles */
.share-screen {
  position: fixed;
  inset: 0;
  background: #000;
  overflow: hidden;
}

.screen-canvas {
  position: relative;
}

.screen-comp-wrapper {
  position: absolute;
  overflow: hidden;
}

.comp-chart {
  width: 100%;
  height: 100%;
}

.comp-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  color: #666;
}

.comp-error {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  color: #ff4d4f;
  font-size: 12px;
}

.screen-text-comp {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.screen-decoration {
  width: 100%;
  height: 100%;
}

.comp-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
</style>
