<template>
  <div ref="containerRef" class="l7-renderer" v-loading="loading"></div>
</template>

<script setup lang="ts">
/**
 * L7 地图渲染器 —— 使用 AntV L7Plot 的专业地理可视化
 * 支持：choropleth（填色地图）、bubble-map（气泡地图）、flow-map（流向地图）
 */

defineOptions({ name: 'L7MapRenderer' })

const props = defineProps<{
  /** 地图类型：china_map | province_map | bubble_map | flow_map | heat_map */
  mapType: string
  rows: any[]
  dimensions: string[]
  metrics: string[]
  styleConfig?: any
}>()

const containerRef = ref<HTMLDivElement>()
const loading = ref(false)
let mapInstance: any = null

const render = async () => {
  if (!containerRef.value) return
  if (!props.rows?.length) {
    mapInstance?.destroy?.()
    mapInstance = null
    return
  }
  loading.value = true
  try {
    const l7plot: any = await import('@antv/l7plot')
    if (mapInstance) {
      mapInstance.destroy?.()
      mapInstance = null
    }

    const sc = props.styleConfig || {}
    const dim = props.dimensions[0]
    const metric = props.metrics[0]

    // 选择 Plot 类
    if (props.mapType === 'china_map' || props.mapType === 'province_map' || !props.mapType.includes('map')) {
      // 填色地图 (Choropleth)
      const { Choropleth } = l7plot
      mapInstance = new Choropleth(containerRef.value, {
        source: {
          data: props.rows,
          joinBy: {
            sourceField: dim,
            geoField: 'name'
          }
        },
        viewLevel: {
          level: props.mapType === 'province_map' ? 'province' : 'country',
          adcode: sc.adcode || 100000
        },
        autoFit: true,
        color: {
          field: metric,
          value: sc.colorScheme || ['#B8E1FF', '#7DAAFF', '#3D76DD', '#0047A5']
        },
        style: { opacity: 0.9, stroke: '#fff', lineWidth: 0.5 },
        label: sc.showLabel !== false ? { field: 'name', style: { fill: '#000', fontSize: 10 } } : undefined,
        tooltip: { items: [dim, metric] },
        legend: sc.showLegend !== false ? { position: 'bottomleft' } : false
      })
    } else if (props.mapType === 'bubble_map') {
      // 气泡地图
      const { DotDensity } = l7plot
      mapInstance = new DotDensity(containerRef.value, {
        source: {
          data: props.rows,
          parser: { type: 'json', x: 'lng', y: 'lat' }
        },
        autoFit: true,
        size: {
          field: metric,
          value: [5, 30]
        },
        color: { field: metric, value: ['#B8E1FF', '#3D76DD'] },
        tooltip: { items: [dim, metric] }
      })
    } else if (props.mapType === 'flow_map') {
      // 流向地图
      const { FlowMap } = l7plot
      mapInstance = new FlowMap(containerRef.value, {
        source: {
          data: props.rows,
          parser: {
            type: 'json',
            x: 'fromLng',
            y: 'fromLat',
            x1: 'toLng',
            y1: 'toLat'
          }
        },
        autoFit: true,
        lineStyle: { width: 1.5, opacity: 0.8 },
        color: sc.lineColor || '#5B8FF9'
      })
    } else if (props.mapType === 'heat_map') {
      // 热力地图
      const { Heatmap } = l7plot
      mapInstance = new Heatmap(containerRef.value, {
        source: {
          data: props.rows,
          parser: { type: 'json', x: 'lng', y: 'lat' }
        },
        autoFit: true,
        shape: 'heatmap',
        size: { field: metric, value: [0, 1] }
      })
    }
  } catch (e) {
    console.error('[L7MapRenderer] render error', e)
  } finally {
    loading.value = false
  }
}

watch(
  () => [props.rows, props.mapType, props.styleConfig],
  () => render(),
  { deep: true }
)

onMounted(() => render())
onUnmounted(() => mapInstance?.destroy?.())
</script>

<style scoped lang="scss">
.l7-renderer {
  width: 100%;
  height: 100%;
  min-height: 300px;
  overflow: hidden;
}
</style>
