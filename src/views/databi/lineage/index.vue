<template>
  <!-- 搜索工作栏 -->
  <ContentWrap>
    <el-form
      class="-mb-15px"
      :model="queryParams"
      :inline="true"
      label-width="80px"
    >
      <el-form-item label="资源类型" prop="resourceType">
        <el-select
          v-model="queryParams.resourceType"
          placeholder="请选择资源类型"
          class="!w-200px"
        >
          <el-option label="数据源" value="datasource" />
          <el-option label="数据集" value="dataset" />
          <el-option label="图表" value="chart" />
          <el-option label="仪表盘" value="dashboard" />
          <el-option label="大屏" value="screen" />
        </el-select>
      </el-form-item>
      <el-form-item label="资源ID" prop="resourceId">
        <el-input-number
          v-model="queryParams.resourceId"
          :controls="false"
          placeholder="请输入资源ID"
          class="!w-200px"
        />
      </el-form-item>
      <el-form-item label="方向" prop="direction">
        <el-radio-group v-model="queryParams.direction">
          <el-radio-button label="forward">影响分析</el-radio-button>
          <el-radio-button label="backward">依赖分析</el-radio-button>
        </el-radio-group>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleTrace">
          <Icon icon="ep:search" class="mr-5px" /> 追溯
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 血缘图 -->
  <ContentWrap>
    <!-- 图例 -->
    <div class="lineage-legend" v-if="hasData">
      <div class="legend-item">
        <span class="legend-dot" style="background: #5470c6"></span>
        <span>数据源</span>
      </div>
      <div class="legend-item">
        <span class="legend-dot" style="background: #91cc75"></span>
        <span>数据集</span>
      </div>
      <div class="legend-item">
        <span class="legend-dot" style="background: #fac858"></span>
        <span>图表</span>
      </div>
      <div class="legend-item">
        <span class="legend-dot" style="background: #ee6666"></span>
        <span>仪表盘/大屏</span>
      </div>
    </div>
    <div
      ref="graphRef"
      class="lineage-graph"
      v-loading="loading"
    ></div>
    <el-empty v-if="!loading && !hasData" description="请选择资源进行血缘追溯" />
  </ContentWrap>
</template>
<script lang="ts" setup>
import * as echarts from 'echarts'
import { LineageApi } from '@/api/databi/lineage'

defineOptions({ name: 'DatabiLineage' })

const queryParams = reactive({
  resourceType: 'dashboard',
  resourceId: undefined as number | undefined,
  direction: 'backward'
})

const loading = ref(false)
const hasData = ref(false)
const graphRef = ref<HTMLDivElement>()
let chart: echarts.ECharts | null = null

/** 类型颜色映射 */
const typeColors: Record<string, string> = {
  datasource: '#409eff',
  dataset: '#67c23a',
  chart: '#e6a23c',
  dashboard: '#9b59b6',
  screen: '#e74c3c'
}

/** 血缘追溯 */
const handleTrace = async () => {
  if (!queryParams.resourceId) return
  loading.value = true
  try {
    const data = await LineageApi.traceLineage(
      queryParams.resourceType,
      queryParams.resourceId,
      queryParams.direction
    )
    hasData.value = (data.nodes?.length || 0) > 0
    if (!hasData.value) return
    const nodes = data.nodes.map((n: any) => ({
      name: `${n.type}:${n.id}`,
      value: n.name,
      category: n.type,
      symbolSize: 40,
      label: { show: true, formatter: n.name },
      itemStyle: { color: typeColors[n.type] || '#999' }
    }))
    const edges = data.edges.map((e: any) => ({
      source: e.source || `${e.from}`,
      target: e.target || `${e.to}`
    }))
    const option = {
      tooltip: { formatter: (p: any) => p.data?.value || p.name },
      series: [
        {
          type: 'graph',
          layout: 'force',
          roam: true,
          draggable: true,
          force: { repulsion: 200, edgeLength: 120 },
          data: nodes,
          links: edges,
          edgeSymbol: ['none', 'arrow'],
          edgeSymbolSize: 8,
          lineStyle: { color: '#aaa', curveness: 0.1 }
        }
      ]
    }
    nextTick(() => {
      initChart()
      chart?.setOption(option, true)
    })
  } finally {
    loading.value = false
  }
}

/** 初始化 ECharts 实例 */
const initChart = () => {
  if (!chart && graphRef.value) {
    chart = echarts.init(graphRef.value)
  }
}

/** 窗口 resize 处理 */
const handleResize = () => {
  chart?.resize()
}

onMounted(() => {
  initChart()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  chart?.dispose()
  chart = null
})
</script>
<style scoped lang="scss">
.lineage-graph {
  width: 100%;
  height: calc(100vh - 300px);
  min-height: 400px;
  max-height: 800px;
}

.lineage-legend {
  display: flex;
  gap: 16px;
  padding: 8px 12px;
  margin-bottom: 8px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
  background: var(--el-fill-color-lighter);
  border-radius: 6px;

  .legend-item {
    display: flex;
    align-items: center;
    gap: 6px;

    .legend-dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
    }
  }
}
</style>
