<template>
  <div>
    <!-- 统计概览卡片 -->
    <el-row :gutter="20" class="mb-20px">
      <el-col :span="8">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-label">今日提交</div>
            <div class="stat-value text-blue-500">{{ statistics.todayCount || 0 }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-label">本周提交</div>
            <div class="stat-value text-green-500">{{ statistics.weekCount || 0 }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-label">本月提交</div>
            <div class="stat-value text-orange-500">{{ statistics.monthCount || 0 }}</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 按模板统计 -->
    <ContentWrap>
      <div class="mb-16px font-bold text-base">按模板分布</div>
      <el-table
        :data="statistics.templateStats || []"
        :stripe="true"
        v-loading="loading"
        header-cell-class-name="report-stat-header-cell"
        cell-class-name="report-stat-cell"
      >
        <el-table-column :label="t('pageLabels.pbbc511d06d')" align="center" prop="templateName" />
        <el-table-column :label="t('pageLabels.p60d30fd905')" align="center" prop="count" />
        <el-table-column :label="t('pageLabels.p380a2fed3f')" align="center" min-width="220">
          <template #default="{ row }">
            <div class="progress-cell">
              <el-progress
                :percentage="getPercentage(row.count)"
                :stroke-width="12"
                :show-text="false"
                class="report-stat-progress"
              />
              <span class="progress-percent">{{ getPercentage(row.count) }}%</span>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </ContentWrap>
  </div>
</template>

<script setup lang="ts">
import request from '@/config/axios'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()


defineOptions({ name: 'BpmReportStatistics' })

const loading = ref(true)

interface TemplateStat {
  templateId: number
  templateName: string
  count: number
}

interface StatisticsData {
  todayCount: number
  weekCount: number
  monthCount: number
  todayShouldCount: number
  todayRate: number
  templateStats: TemplateStat[]
}

const statistics = ref<Partial<StatisticsData>>({})

/** 计算占比 */
const getPercentage = (count: number): number => {
  const totalCount = (statistics.value.templateStats || []).reduce((sum, t) => sum + (t.count || 0), 0)
  if (totalCount === 0) return 0
  return Math.round((count / totalCount) * 100)
}

/** 加载统计数据 */
const loadStatistics = async () => {
  loading.value = true
  try {
    statistics.value = await request.get({ url: '/bpm/report/statistics/summary' })
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadStatistics()
})
</script>

<style scoped>
.stat-card {
  text-align: center;
  padding: 10px 0;
}
.stat-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 8px;
}
.stat-value {
  font-size: 32px;
  font-weight: 700;
}

/* 表头与单元格内容居中 */
:deep(.report-stat-header-cell),
:deep(.report-stat-cell) {
  text-align: center !important;
}

/* 占比列：进度条 + 右侧百分比，整体水平垂直居中 */
.progress-cell {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 2px;
  min-height: 40px;
  width: 100%;
}

.report-stat-progress {
  flex: 0 0 160px;
  margin: 0;
}

/* 百分比文字在图形右侧，深色醒目 */
.progress-percent {
  color: #303133;
  font-size: 14px;
  font-weight: 500;
  min-width: 40px;
  text-align: right;
}
</style>
