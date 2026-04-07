<!-- 员工业绩统计 -->
<template>
  <!-- Echarts图 -->
  <el-card shadow="never">
    <el-skeleton :loading="loading" animated>
      <Echart :height="500" :options="echartsOption" />
    </el-skeleton>
  </el-card>

  <!-- 统计列表 -->
  <el-card shadow="never" class="mt-16px">
    <el-table v-loading="loading" :data="tableData" table-layout="auto">
      <el-table-column
        v-for="item in columnsData"
        :key="item.prop"
        :label="item.label"
        :prop="item.prop"
        align="center">
        <template #default="scope">
          {{ scope.row[item.prop] }}
        </template>
      </el-table-column>
    </el-table>
  </el-card>
</template>
<script setup lang="ts">
import { watch } from 'vue'
import { EChartsOption } from 'echarts'
import {
  StatisticsPerformanceApi,
  StatisticsPerformanceRespVO
} from '@/api/crm/statistics/performance'
import { useI18n } from 'vue-i18n'

const { t, locale } = useI18n()

defineOptions({ name: 'ContractCountPerformance' })
const props = defineProps<{ queryParams: any }>() // 搜索参数

const loading = ref(false) // 加载中
const list = ref<StatisticsPerformanceRespVO[]>([]) // 列表的数据

/** 柱状图配置：纵向 */
const echartsOption = reactive<EChartsOption>({
  grid: {
    left: 20,
    right: 20,
    bottom: 20,
    containLabel: true
  },
  legend: {},
  series: [
    { name: '', type: 'line', data: [] },
    { name: '', type: 'line', data: [] },
    { name: '', type: 'line', data: [] },
    { name: '', type: 'line', yAxisIndex: 1, data: [] },
    { name: '', type: 'line', yAxisIndex: 1, data: [] }
  ],
  toolbox: {
    feature: {
      dataZoom: {
        xAxisIndex: false // 数据区域缩放：Y 轴不缩放
      },
      brush: {
        type: ['lineX', 'clear'] // 区域缩放按钮、还原按钮
      },
      saveAsImage: { show: true, name: '' } // 保存为图片
    }
  },
  tooltip: {
    trigger: 'axis',
    axisPointer: {
      type: 'shadow'
    }
  },
  yAxis: [
    {
      type: 'value',
      name: '',
      axisTick: {
        show: false
      },
      axisLabel: {
        color: '#BDBDBD',
        formatter: '{value}'
      },
      /** 坐标轴轴线相关设置 */
      axisLine: {
        lineStyle: {
          color: '#BDBDBD'
        }
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: '#e6e6e6'
        }
      }
    },
    {
      type: 'value',
      name: '',
      axisTick: {
        alignWithLabel: true,
        lineStyle: {
          width: 0
        }
      },
      axisLabel: {
        color: '#BDBDBD',
        formatter: '{value}%'
      },
      /** 坐标轴轴线相关设置 */
      axisLine: {
        lineStyle: {
          color: '#BDBDBD'
        }
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: '#e6e6e6'
        }
      }
    }
  ],
  xAxis: {
    type: 'category',
    name: '',
    data: []
  }
}) as EChartsOption

const applyChartLocale = () => {
  const s = echartsOption.series
  if (!s || s.length < 5) return
  s[0].name = t('crm.statisticsPerformance.contractCountSeriesCurrent')
  s[1].name = t('crm.statisticsPerformance.contractCountSeriesLastMonth')
  s[2].name = t('crm.statisticsPerformance.contractCountSeriesLastYear')
  s[3].name = t('crm.statisticsPerformance.seriesMomRate')
  s[4].name = t('crm.statisticsPerformance.seriesYoyRate')
  if (echartsOption.xAxis && typeof echartsOption.xAxis === 'object') {
    ;(echartsOption.xAxis as Record<string, unknown>).name = t('crm.statisticsPerformance.date')
  }
  const y0 = echartsOption.yAxis?.[0]
  if (y0 && typeof y0 === 'object') {
    ;(y0 as Record<string, unknown>).name = t('crm.statisticsPerformance.quantityAxis')
  }
  if (echartsOption.toolbox?.feature?.saveAsImage) {
    echartsOption.toolbox.feature.saveAsImage.name = t('crm.statisticsPerformance.saveChartName')
  }
}

const tableData = reactive([
  { title: '' },
  { title: '' },
  { title: '' },
  { title: '' },
  { title: '' }
])

const fillTableRowTitles = () => {
  tableData[0].title = t('crm.statisticsPerformance.contractCountTableCurrent')
  tableData[1].title = t('crm.statisticsPerformance.contractCountTableLastMonth')
  tableData[2].title = t('crm.statisticsPerformance.contractCountTableLastYear')
  tableData[3].title = t('crm.statisticsPerformance.seriesMomRate')
  tableData[4].title = t('crm.statisticsPerformance.seriesYoyRate')
}

/** 获取统计数据 */
const loadData = async () => {
  // 1. 加载统计数据
  loading.value = true
  const performanceList = await StatisticsPerformanceApi.getContractCountPerformance(
    props.queryParams
  )

  // 2.1 更新 Echarts 数据
  if (echartsOption.xAxis && echartsOption.xAxis['data']) {
    echartsOption.xAxis['data'] = performanceList.map((s: StatisticsPerformanceRespVO) => s.time)
  }
  if (echartsOption.series && echartsOption.series[0] && echartsOption.series[0]['data']) {
    echartsOption.series[0]['data'] = performanceList.map(
      (s: StatisticsPerformanceRespVO) => s.currentMonthCount
    )
  }
  if (echartsOption.series && echartsOption.series[1] && echartsOption.series[1]['data']) {
    echartsOption.series[1]['data'] = performanceList.map(
      (s: StatisticsPerformanceRespVO) => s.lastMonthCount
    )
    echartsOption.series[3]['data'] = performanceList.map((s: StatisticsPerformanceRespVO) =>
      s.lastMonthCount !== 0
        ? (((s.currentMonthCount - s.lastMonthCount) / s.lastMonthCount) * 100).toFixed(2)
        : 'NULL'
    )
  }
  if (echartsOption.series && echartsOption.series[2] && echartsOption.series[2]['data']) {
    echartsOption.series[2]['data'] = performanceList.map(
      (s: StatisticsPerformanceRespVO) => s.lastYearCount
    )
    echartsOption.series[4]['data'] = performanceList.map((s: StatisticsPerformanceRespVO) =>
      s.lastYearCount !== 0
        ? (((s.currentMonthCount - s.lastYearCount) / s.lastYearCount) * 100).toFixed(2)
        : 'NULL'
    )
  }

  applyChartLocale()

  // 2.2 更新列表数据
  list.value = performanceList
  convertListData()
  loading.value = false
}

// 初始化数据
const columnsData = reactive<{ label: string; prop: string }[]>([])

// 定义 convertListData 方法，数据行列转置，展示每月数据
const convertListData = () => {
  fillTableRowTitles()
  const columnObj = { label: t('crm.statisticsPerformance.date'), prop: 'title' }
  columnsData.splice(0, columnsData.length) //清空数组
  columnsData.push(columnObj)

  list.value.forEach((item, index) => {
    const col = { label: item.time, prop: 'prop' + index }
    columnsData.push(col)
    tableData[0]['prop' + index] = item.currentMonthCount
    tableData[1]['prop' + index] = item.lastMonthCount
    tableData[2]['prop' + index] = item.lastYearCount
    tableData[3]['prop' + index] =
      item.lastMonthCount !== 0
        ? (((item.currentMonthCount - item.lastMonthCount) / item.lastMonthCount) * 100).toFixed(2)
        : 'NULL'
    tableData[4]['prop' + index] =
      item.lastYearCount !== 0
        ? (((item.currentMonthCount - item.lastYearCount) / item.lastYearCount) * 100).toFixed(2)
        : 'NULL'
  })
}

watch(locale, () => {
  applyChartLocale()
  if (list.value.length) convertListData()
})

defineExpose({ loadData })

/** 初始化 */
onMounted(async () => {
  await loadData()
})
</script>
