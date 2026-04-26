<template>
  <div class="mes-home">
    <!-- Row 1: KPI 卡片 -->
    <HomeKpiCards :summary="summary" @navigate="handleNavigate" />

    <!-- Section: 生产概览 -->
    <div class="section-head">
      <span class="section-accent"></span>
      <span class="section-title">生产概览</span>
    </div>

    <!-- Row 2: 生产趋势 + 待办异常 -->
    <el-row :gutter="16" class="mb-16px">
      <el-col :xl="16" :lg="16" :md="24" :sm="24" :xs="24" class="mb-16px">
        <HomeProductionTrend />
      </el-col>
      <el-col :xl="8" :lg="8" :md="24" :sm="24" :xs="24" class="mb-16px">
        <HomeAlertPanel :summary="summary" @navigate="handleNavigate" />
      </el-col>
    </el-row>

    <!-- Section: 数据洞察 -->
    <div class="section-head">
      <span class="section-accent"></span>
      <span class="section-title">数据洞察</span>
    </div>

    <!-- Row 3: 工单分布 + 快捷入口 -->
    <el-row :gutter="16">
      <el-col :xl="12" :lg="12" :md="24" :sm="24" :xs="24" class="mb-16px">
        <HomeWorkOrderChart />
      </el-col>
      <el-col :xl="12" :lg="12" :md="24" :sm="24" :xs="24" class="mb-16px">
        <HomeShortcuts @navigate="handleNavigate" />
      </el-col>
    </el-row>
  </div>
</template>

<script lang="ts" setup>
import { useRouter } from 'vue-router'
import { MesHomeStatisticsApi, MesHomeSummaryVO } from '@/api/mes/home'
import HomeKpiCards from './HomeKpiCards.vue'
import HomeAlertPanel from './HomeAlertPanel.vue'
import HomeProductionTrend from './HomeProductionTrend.vue'
import HomeWorkOrderChart from './HomeWorkOrderChart.vue'
import HomeShortcuts from './HomeShortcuts.vue'

defineOptions({ name: 'MesHome' })

const router = useRouter()

const summary = ref<MesHomeSummaryVO>({
  workOrderActiveCount: 0,
  workOrderPrepareCount: 0,
  workOrderFinishedCount: 0,
  todayOutput: 0,
  yesterdayOutput: 0,
  todayQualifiedQuantity: 0,
  todayUnqualifiedQuantity: 0,
  machineryTotal: 0,
  machineryProducing: 0,
  machineryStop: 0,
  machineryMaintenance: 0,
  andonActiveCount: 0,
  repairActiveCount: 0
})

const handleNavigate = (name: string) => {
  router.push({ name })
}

onMounted(async () => {
  summary.value = await MesHomeStatisticsApi.getHomeSummary()
})
</script>

<style lang="scss" scoped>
.mes-home {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.section-head {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 4px;
  margin-bottom: 12px;
}

.section-accent {
  width: 4px;
  height: 18px;
  border-radius: 2px;
  background: linear-gradient(180deg, #1a6ef5, #0ea5e9);
  flex-shrink: 0;
}

.section-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}
</style>
