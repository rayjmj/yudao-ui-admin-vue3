<template>
  <div class="report-statistics">
    <!-- 与下方同 ContentWrap premium：圆角、描边、阴影与表格局部样式一致 -->
    <ContentWrap title="数据概览" :body-style="{ padding: '20px 24px 22px' }">
      <el-row :gutter="24">
        <el-col :xs="24" :sm="8" :span="8">
          <div class="stat-tile">
            <div class="stat-label">今日提交</div>
            <div class="stat-value stat-value--primary">{{ statistics.todayCount || 0 }}</div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="8" :span="8">
          <div class="stat-tile">
            <div class="stat-label">本周提交</div>
            <div class="stat-value stat-value--success">{{ statistics.weekCount || 0 }}</div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="8" :span="8">
          <div class="stat-tile">
            <div class="stat-label">本月提交</div>
            <div class="stat-value stat-value--warning">{{ statistics.monthCount || 0 }}</div>
          </div>
        </el-col>
      </el-row>
    </ContentWrap>

    <ContentWrap title="按模板分布">
      <el-table
        :data="statistics.templateStats || []"
        :stripe="true"
        v-loading="loading"
        header-cell-class-name="report-stat-header-cell"
        cell-class-name="report-stat-cell"
      >
        <el-table-column :label="t('bpm.pgForm.templateName')" align="center" prop="templateName" />
        <el-table-column :label="t('bpm.u.tiJiaoShuLiang')" align="center" prop="count" />
        <el-table-column :label="t('bpm.u.zhanBi')" align="center" min-width="220">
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

<style scoped lang="scss">
.report-statistics {
  :deep(.el-col) {
    display: flex;
  }
}

.stat-tile {
  flex: 1;
  text-align: center;
  padding: 12px 16px 8px;
  min-height: 92px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

@media (width >= 768px) {
  .report-statistics :deep(.el-col:not(:last-child) .stat-tile) {
    border-right: 1px solid var(--el-border-color-lighter);
  }
}

.stat-label {
  font-size: 13px;
  font-weight: 600;
  color: var(--el-text-color-secondary);
  margin-bottom: 10px;
  line-height: 1.3;
}

.stat-value {
  font-size: 30px;
  font-weight: 700;
  line-height: 1.15;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
}

.stat-value--primary {
  color: var(--el-color-primary);
}

.stat-value--success {
  color: var(--el-color-success);
}

.stat-value--warning {
  color: var(--el-color-warning);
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
