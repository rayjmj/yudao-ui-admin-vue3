<template>
  <!-- 嵌入页铺满视口：自适应、不裁剪(contain)、留白用深色与内容融合 -->
  <div class="h-full w-full min-h-0 min-w-0 flex flex-col embed-viewer-root bg-[#0d1b2a]">
    <div v-if="loading" class="h-full w-full flex items-center justify-center">
      <el-result icon="info" :title="t('dataease.embed.loadingTitle')" :sub-title="t('dataease.embed.loadingSubTitle')" />
    </div>
    <div v-else-if="error" class="h-full w-full flex items-center justify-center">
      <el-result icon="error" :title="t('dataease.embed.loadFailedTitle')" :sub-title="error">
        <template #extra>
          <el-button type="primary" @click="loadEmbed">{{ t('dataease.embed.retry') }}</el-button>
        </template>
      </el-result>
    </div>
    <!-- 嵌入区域：DIV 与 iframe 共用 scale 包装，实现铺满、不裁剪、随窗口自适应 -->
    <template v-else>
      <div ref="scaleWrapperRef" class="dataease-scale-wrapper" :class="{ 'scale-mode-fit-height': scaleMode === 'fitHeight' }">
        <div v-if="scaleMode === 'fitHeight'" class="dataease-fit-height-scroll">
          <div class="dataease-fit-height-inner" :style="fitHeightInnerStyle">
            <div class="dataease-scalable" :style="scalableStyle">
              <iframe
                v-if="embedMode === 'iframe' && iframeSrc"
                id="dataease-iframe"
                :src="iframeSrc"
                class="dataease-iframe-inner border-0"
                allow="fullscreen"
                @load="onIframeLoad"
              ></iframe>
              <div v-else-if="embedMode !== 'iframe'" id="dataease-embed-container" class="dataease-div-container"></div>
            </div>
          </div>
        </div>
        <template v-else>
          <div class="dataease-scalable" :style="scalableStyle">
            <iframe
              v-if="embedMode === 'iframe' && iframeSrc"
              id="dataease-iframe"
              :src="iframeSrc"
              class="dataease-iframe-inner border-0"
              allow="fullscreen"
              @load="onIframeLoad"
            ></iframe>
            <div v-else-if="embedMode !== 'iframe'" id="dataease-embed-container" class="dataease-div-container"></div>
          </div>
        </template>
      </div>
      <!-- 操作提示（仅 iframe 模式显示） -->
      <div v-if="embedMode === 'iframe'" class="absolute bottom-2 right-2 flex gap-3 z-10">
        <a
          href="javascript:void(0)"
          class="text-12px text-white/70 hover:text-white"
          @click.prevent="switchToDivMode"
        >{{ t('dataease.embed.switchToDivModeTip') }}</a>
        <a
          v-if="!route.query.noProxy"
          href="javascript:void(0)"
          class="text-12px text-white/70 hover:text-white"
          @click.prevent="switchToNoProxy"
        >{{ t('dataease.embed.tryDirectDataEase') }}</a>
      </div>
    </template>
  </div>
</template>

<script lang="ts" setup>
import { nextTick } from 'vue'
import { getDataEaseEmbedToken } from '@/api/dataease'

defineOptions({ name: 'DataEaseEmbedViewer' })

const { t } = useI18n() // 国际化

const route = useRoute()
const router = useRouter()
const loading = ref(true)
const error = ref<string | null>(null)
const iframeSrc = ref('')
const iframeParamsRef = ref<{ params: Record<string, unknown>; send: () => void } | null>(null)
let dataeaseInstance: { destroy?: () => void } | null = null
let iframeMessageHandler: ((e: MessageEvent) => void) | null = null

// embedMode: div（默认）| iframe。DIV 空白时可尝试 ?embedMode=iframe
const embedMode = computed(() => (route.query.embedMode as string) || 'div')
const dvId = computed(() => (route.query.dvId as string) || (route.query.dvid as string) || '')
const busiFlag = computed((): 'dashboard' | 'dataV' => {
  const v = (route.query.busiFlag as string) || 'dashboard'
  return v && 'dataV'.toLowerCase() === v.toLowerCase() ? 'dataV' : 'dashboard'
})
// 响应式缩放：大屏设计尺寸，默认 2300x1080 适配常见可视区，可通过 ?designW=&designH= 覆盖
const DESIGN_WIDTH = 2300
const DESIGN_HEIGHT = 1080
const designWidth = computed(() => parseInt(String(route.query.designW || route.query.designWidth || DESIGN_WIDTH), 10) || DESIGN_WIDTH)
const designHeight = computed(() => parseInt(String(route.query.designH || route.query.designHeight || DESIGN_HEIGHT), 10) || DESIGN_HEIGHT)
// scaleMode: contain（默认）| cover | fitHeight（按高铺满，横向滚动看全）
const scaleMode = computed(() => {
  const v = (route.query.scaleMode as string) || 'contain'
  const m = v.toLowerCase()
  return m === 'cover' ? 'cover' : m === 'fitheight' ? 'fitHeight' : 'contain'
})

const scaleWrapperRef = ref<HTMLElement | null>(null)
const scale = ref(1)

function updateScale() {
  const el = scaleWrapperRef.value
  if (!el) return
  const { clientWidth: w, clientHeight: h } = el
  if (w < 10 || h < 10) return
  const dw = designWidth.value
  const dh = designHeight.value
  const mode = scaleMode.value
  const s = mode === 'cover'
    ? Math.max(w / dw, h / dh)   // cover：铺满，可能裁切
    : mode === 'fitHeight'
      ? h / dh                   // fitHeight：按高铺满，可横向滚动看全
      : Math.min(w / dw, h / dh) // contain：完整，可能留白
  scale.value = s
}

const scalableStyle = computed(() => ({
  width: `${designWidth.value}px`,
  height: `${designHeight.value}px`,
  transform: `scale(${scale.value})`,
  transformOrigin: scaleMode.value === 'fitHeight' ? 'left center' : 'center center'
}))

// fitHeight 模式：内层尺寸为缩放后大小，使横向滚动区域正确
const fitHeightInnerStyle = computed(() => ({
  width: `${Math.round(designWidth.value * scale.value)}px`,
  height: `${Math.round(designHeight.value * scale.value)}px`,
  flexShrink: 0
}))

function loadDataEaseScript(baseUrl: string): Promise<void> {
  const scriptId = 'dataease-div-import'
  if (document.getElementById(scriptId)) {
    return (window as any).DataEaseBi
      ? Promise.resolve()
      : new Promise((resolve) => {
          const check = () => ((window as any).DataEaseBi ? resolve() : setTimeout(check, 50))
          check()
        })
  }
  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.id = scriptId
    script.crossOrigin = 'anonymous'
    script.type = 'module'
    const base = baseUrl.replace(/#.*$/, '').replace(/\/+$/, '')
    script.src = `${base}/js/div_import_0.0.0-dataease.js`
    script.onload = () => {
      const wait = () => ((window as any).DataEaseBi ? resolve() : setTimeout(wait, 50))
      wait()
    }
    script.onerror = () => reject(new Error(t('dataease.embed.divJsLoadFailed')))
    document.head.appendChild(script)
  })
}

const loadEmbed = async () => {
  const directLink = (route.query.link as string) || ''
  if (directLink && (directLink.startsWith('http://') || directLink.startsWith('https://'))) {
    error.value = t('dataease.embed.divRequiresDvId')
    loading.value = false
    return
  }

  if (!dvId.value) {
    error.value = t('dataease.embed.missingDvId')
    loading.value = false
    return
  }

  loading.value = true
  error.value = null
  iframeSrc.value = ''
  iframeParamsRef.value = null
  if (iframeMessageHandler) {
    window.removeEventListener('message', iframeMessageHandler, false)
    iframeMessageHandler = null
  }
  if (dataeaseInstance?.destroy) {
    dataeaseInstance.destroy()
    dataeaseInstance = null
  }

  try {
    const res = await getDataEaseEmbedToken({
      dvId: dvId.value,
      busiFlag: busiFlag.value
    })
    // 兼容后端返回 { code, data: { embeddedToken, embedUrl } } 的嵌套结构
    const payload = (res as any)?.data != null ? (res as any).data : res
    const embeddedToken = payload?.embeddedToken
    const embedUrl = payload?.embedUrl
    if (!embeddedToken || !embedUrl) {
      throw new Error(
        t('dataease.embed.missingEmbedInfo', { response: JSON.stringify(res ?? {}).slice(0, 200) })
      )
    }

    const useProxy = import.meta.env.VITE_USE_DATAEASE_PROXY === 'true'
    const forceNoProxy = route.query.noProxy === '1' || route.query.noProxy === 'true'
    // baseUrl 必须以 / 结尾，否则 DataEase 内部 baseUrl + "./de2api/..." 会拼成 dataease-proxy./de2api 导致 401
    const baseUrl = (useProxy && !forceNoProxy
      ? `${window.location.origin}/dataease-proxy`
      : embedUrl.replace(/#.*$/, '').replace(/\/+$/, '')
    ) + '/'

    if (embedMode.value === 'iframe') {
      // 严格按官方文档 https://dataease.io/docs/v2/embedded/iframe/ 构建参数
      const params = {
        busiFlag: busiFlag.value,
        dvId: dvId.value,
        type: 'Dashboard',
        embeddedToken,
        'de-embedded': true
      }
      const sendParams = () => {
        const iframe = document.getElementById('dataease-iframe') as HTMLIFrameElement
        if (iframe?.contentWindow) {
          iframe.contentWindow.postMessage(params, '*')
          if (import.meta.env.DEV) {
            console.log('[DataEase iframe] postMessage 已发送', { dvId: dvId.value, busiFlag: busiFlag.value })
          }
        }
      }
      // 官方文档：监听 msgOrigin===de-fit2cloud 后 postMessage 发送参数
      iframeMessageHandler = (e: MessageEvent) => {
        if (e.data?.msgOrigin === 'de-fit2cloud') {
          if (import.meta.env.DEV) {
            console.log('[DataEase iframe] 收到 de-fit2cloud，发送初始化参数')
          }
          sendParams()
        }
      }
      window.addEventListener('message', iframeMessageHandler, false)
      iframeParamsRef.value = { params, send: sendParams }
      // 官方文档：url 固定为 chart-view，如 https://xxx/#/chart-view
      const hash = embedUrl.includes('#') ? embedUrl.substring(embedUrl.indexOf('#')) : '#/chart-view'
      iframeSrc.value = useProxy && !forceNoProxy
        ? `${window.location.origin}/dataease-proxy${hash}`
        : embedUrl
    } else {
      // DIV 模式：DataEaseBi.initialize，见 https://dataease.io/docs/v2/embedded/div/
      await loadDataEaseScript(baseUrl)

      const DataEaseBi = (window as any).DataEaseBi
      if (!DataEaseBi) {
        throw new Error(t('dataease.embed.dataEaseBiNotLoaded'))
      }

      dataeaseInstance = new DataEaseBi('Dashboard', {
        baseUrl,
        token: embeddedToken,
        dvId: dvId.value,
        busiFlag: busiFlag.value
      })

      loading.value = false
      await nextTick()
      // 等待 layout 完成，官方 demo 在 window.onload 后初始化
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
      updateScale()
      const container = document.getElementById('dataease-embed-container')
      if (container) {
        const rect = container.getBoundingClientRect()
        if (import.meta.env.DEV) {
          console.log('[DataEase DIV] 设计尺寸:', designWidth.value, 'x', designHeight.value, 'scale:', scale.value)
        }
        if (rect.width < 10 || rect.height < 10) {
          console.warn('[DataEase DIV] 容器尺寸过小，请检查父级布局')
        }
      }
      ;(dataeaseInstance as any).initialize({ container: '#dataease-embed-container' })
    }
  } catch (e: any) {
    error.value = e?.message || t('dataease.embed.loadFailedPleaseRetry')
  } finally {
    loading.value = false
  }
}

let resizeObserver: ResizeObserver | null = null
watch(scaleMode, () => updateScale())
watch(
  () => scaleWrapperRef.value,
  (el) => {
    if (resizeObserver) {
      resizeObserver.disconnect()
      resizeObserver = null
    }
    if (el) {
      updateScale()
      resizeObserver = new ResizeObserver(updateScale)
      resizeObserver.observe(el)
    }
  },
  { immediate: true }
)

function switchToDivMode() {
  const q = { ...route.query, embedMode: 'div' }
  delete (q as Record<string, unknown>).noProxy
  router.replace({ path: route.path, query: q })
}

function switchToNoProxy() {
  const q = { ...route.query, noProxy: '1' }
  router.replace({ path: route.path, query: q })
}

// iframe 加载后：多次 postMessage 重试 + 更新 scale（铺满、不裁剪、自适应）
function onIframeLoad() {
  updateScale()
  ;[300, 800, 1500].forEach((ms) => {
    setTimeout(() => {
      iframeParamsRef?.send?.()
      if (ms === 800) updateScale()
    }, ms)
  })
}

onMounted(() => {
  loadEmbed().catch(() => undefined)
})

watch(
  () => route.fullPath,
  () => {
    if (route.path.includes('/dataease/embed')) {
      loadEmbed().catch(() => undefined)
    }
  }
)

onUnmounted(() => {
  resizeObserver?.disconnect()
  resizeObserver = null
  if (iframeMessageHandler) {
    window.removeEventListener('message', iframeMessageHandler, false)
    iframeMessageHandler = null
  }
  if (dataeaseInstance?.destroy) {
    dataeaseInstance.destroy()
  }
})
</script>

<style scoped>
/* 嵌入页：内容 cover 铺满视口，小屏下跟随窗口缩放 */
.embed-viewer-root {
  height: 100%;
  min-height: 0;
  min-width: 0;
  overflow: hidden;
}
/* 缩放容器：min-width:0 允许 flex 子项在小屏下收缩，避免溢出 */
.dataease-scale-wrapper {
  flex: 1;
  min-height: 0;
  min-width: 0;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}
/* fitHeight 模式：按高铺满，内容过宽时允许横向滚动，避免左右裁剪 */
.dataease-scale-wrapper.scale-mode-fit-height {
  overflow: hidden;
  justify-content: flex-start;
}
/* 显式滚动容器：约束宽度后 overflow-x:auto 才能生效 */
.dataease-fit-height-scroll {
  flex: 1;
  min-width: 0;
  width: 100%;
  overflow-x: auto;
  overflow-y: hidden;
}
.dataease-fit-height-inner {
  flex-shrink: 0;
}
/* 设计画布：固定尺寸由 scalableStyle 设置 */
.dataease-scalable {
  flex-shrink: 0;
  position: relative;
}
/* iframe 在 scale 包装内：填满设计画布 2300x1080，由外层 transform scale 实现铺满、不裁剪、自适应 */
.dataease-iframe-inner {
  width: 100%;
  height: 100%;
  min-height: 360px;
  display: block;
}
.dataease-div-container {
  width: 100%;
  height: 100%;
  position: absolute;
  inset: 0;
  overflow: hidden;
}
</style>
