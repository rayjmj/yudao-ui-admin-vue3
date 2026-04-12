<!-- 销售漏斗分析 -->
<template>
  <!-- Echarts图 -->
  <el-card shadow="never">
    <el-row>
      <el-col :span="24">
        <el-button-group class="mb-10px">
          <el-button type="primary" @click="handleActive(true)">{{ t('crm.ui.statistics.funnel.components.funnelBusiness.keHuShiJiao') }}</el-button>
          <el-button type="primary" @click="handleActive(false)">{{ t('crm.ui.statistics.funnel.components.funnelBusiness.dongTaiShiJiao') }}</el-button>
        </el-button-group>
        <el-skeleton :loading="loading" animated>
          <Echart :height="500" :options="echartsOption" />
        </el-skeleton>
      </el-col>
    </el-row>
  </el-card>

  <!-- 统计列表 -->
  <el-card class="mt-16px" shadow="never">
    <el-table v-loading="loading" :data="list" table-layout="auto">
      <el-table-column align="center" :label="t('crm.ui.business.components.businessProduct.xuHao')" type="index" min-width="80" />
      <el-table-column align="center" :label="t('crm.ui.business.status.businessStatus.jieDuan')" prop="endStatus" min-width="200">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.CRM_BUSINESS_END_STATUS_TYPE" :value="scope.row.endStatus" />
        </template>
      </el-table-column>
      <el-table-column align="center" :label="t('crm.ui.statistics.funnel.components.funnelBusiness.shangJiShu')" min-width="200" prop="businessCount" />
      <el-table-column align="center" :label="t('crm.ui.statistics.funnel.components.funnelBusiness.shangJiZongJinEYuan')" min-width="200" prop="totalPrice" />
    </el-table>
  </el-card>
</template>
<script lang="ts" setup>
import { CrmStatisticFunnelRespVO, StatisticFunnelApi } from '@/api/crm/statistics/funnel'
import { EChartsOption } from 'echarts'
import { DICT_TYPE } from '@/utils/dict'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()


defineOptions({ name: 'FunnelBusiness' })
const props = defineProps<{ queryParams: any }>() // 搜索参数

const active = ref(true)
const loading = ref(false) // 加载中
const list = ref<CrmStatisticFunnelRespVO[]>([]) // 列表的数据

/** 销售漏斗 */
const echartsOption = reactive<EChartsOption>({
  title: {
    text: '销售漏斗'
  },
  tooltip: {
    trigger: 'item',
    formatter: '{a} <br/>{b}'
  },
  toolbox: {
    feature: {
      dataView: { readOnly: false },
      restore: {},
      saveAsImage: {}
    }
  },
  legend: {
    // 须与 funnel series的 data[].name 一致，否则 ECharts 报 “series not exists”
    data: ['客户-0个', '商机-0个', '赢单-0个']
  },
  series: [
    {
      name: '销售漏斗',
      type: 'funnel',
      left: '10%',
      top: 60,
      bottom: 60,
      width: '80%',
      min: 0,
      max: 100,
      minSize: '0%',
      maxSize: '100%',
      sort: 'descending',
      gap: 2,
      label: {
        show: true,
        position: 'inside'
      },
      labelLine: {
        length: 10,
        lineStyle: {
          width: 1,
          type: 'solid'
        }
      },
      itemStyle: {
        borderColor: '#fff',
        borderWidth: 1
      },
      emphasis: {
        label: {
          fontSize: 20
        }
      },
      data: [
        { value: 60, name: '客户-0个' },
        { value: 40, name: '商机-0个' },
        { value: 20, name: '赢单-0个' }
      ]
    }
  ]
}) as EChartsOption

const handleActive = async (val: boolean) => {
  active.value = val
  await loadData()
}

/** 获取统计数据 */
const loadData = async () => {
  loading.value = true
  // 1. 加载漏斗数据
  const data = (await StatisticFunnelApi.getFunnelSummary(
    props.queryParams
  )) as CrmStatisticFunnelRespVO
  // 2.1 更新 Echarts 数据
  if (
    !!data &&
    echartsOption.series &&
    echartsOption.series[0] &&
    echartsOption.series[0]['data']
  ) {
    // tips：写死 value 值是为了保持漏斗顺序不变
    const funnelData: { value: number; name: string }[] = []
    if (active.value) {
      funnelData.push({ value: 60, name: `客户-${data.customerCount || 0}个` })
      funnelData.push({ value: 40, name: `商机-${data.businessCount || 0}个` })
      funnelData.push({ value: 20, name: `赢单-${data.businessWinCount || 0}个` })
    } else {
      funnelData.push({ value: data.customerCount || 0, name: `客户-${data.customerCount || 0}个` })
      funnelData.push({ value: data.businessCount || 0, name: `商机-${data.businessCount || 0}个` })
      funnelData.push({ value: data.businessWinCount || 0, name: `赢单-${data.businessWinCount || 0}个` })
    }

    echartsOption.series[0]['data'] = funnelData
    if (echartsOption.legend && typeof echartsOption.legend === 'object' && !Array.isArray(echartsOption.legend)) {
      echartsOption.legend.data = funnelData.map((item) => item.name)
    }
  }
  // 2.2 获取商机结束状态统计
  list.value = await StatisticFunnelApi.getBusinessSummaryByEndStatus(props.queryParams)
  loading.value = false
}
defineExpose({ loadData })

/** 初始化 */
onMounted(() => {
  loadData()
})
</script>
