<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="80px"
    >
      <el-form-item :label="t('hr.attendance.common.group')" prop="groupId">
        <el-select
          v-model="queryParams.groupId"
          :placeholder="t('hr.attendance.common.group')"
          clearable
          class="!w-200px"
        >
          <el-option
            v-for="item in groupList"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('hr.attendance.common.month')" prop="month">
        <el-date-picker
          v-model="queryParams.month"
          type="month"
          :placeholder="t('hr.attendance.report.monthPlaceholder')"
          value-format="YYYY-MM"
          class="!w-200px"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery">
          <Icon icon="ep:search" class="mr-5px" /> {{ t('common.search') }}
        </el-button>
        <el-button @click="resetQuery">
          <Icon icon="ep:refresh" class="mr-5px" /> {{ t('common.reset') }}
        </el-button>
        <el-button
          type="success"
          plain
          @click="handleExport"
          v-hasPermi="['attendance:report:export']"
          :loading="exportLoading"
        >
          <Icon icon="ep:download" class="mr-5px" /> {{ t('hr.attendance.common.export') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table
      v-loading="loading"
      :data="reportList"
      border
      class="w-full"
      :show-overflow-tooltip="true"
    >
      <el-table-column :label="t('hr.attendance.report.user')" prop="userName" min-width="140" fixed />
      <el-table-column :label="t('hr.attendance.report.dept')" prop="deptName" min-width="160" />
      <el-table-column :label="t('hr.attendance.report.shouldDays')" align="center" prop="shouldDays" min-width="120" />
      <el-table-column :label="t('hr.attendance.report.actualDays')" align="center" prop="actualDays" min-width="120" />
      <el-table-column :label="t('hr.attendance.report.lateTimes')" align="center" prop="lateTimes" min-width="115">
        <template #default="scope">
          <span :class="{ 'text-red-500': scope.row.lateTimes > 0 }">{{ scope.row.lateTimes }}</span>
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.attendance.report.earlyTimes')" align="center" prop="earlyTimes" min-width="115">
        <template #default="scope">
          <span :class="{ 'text-red-500': scope.row.earlyTimes > 0 }">{{ scope.row.earlyTimes }}</span>
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.attendance.report.missTimes')" align="center" prop="missTimes" min-width="115">
        <template #default="scope">
          <span :class="{ 'text-red-500': scope.row.missTimes > 0 }">{{ scope.row.missTimes }}</span>
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.attendance.report.absentDays')" align="center" prop="absentDays" min-width="115">
        <template #default="scope">
          <span :class="{ 'text-red-500': scope.row.absentDays > 0 }">{{ scope.row.absentDays }}</span>
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.attendance.report.correctionTimes')" align="center" prop="correctionTimes" min-width="115" />
      <el-table-column :label="t('hr.attendance.report.outsideTimes')" align="center" prop="outsideTimes" min-width="115" />
      <el-table-column :label="t('hr.attendance.report.overtimeHours')" align="center" prop="overtimeHours" min-width="115" />
      <el-table-column :label="t('hr.attendance.report.workHours')" align="center" prop="totalWorkHours" min-width="120" />
      <el-table-column :label="t('hr.attendance.report.attendanceRate')" align="center" min-width="160">
        <template #default="scope">
          <el-progress
            :percentage="scope.row.shouldDays > 0 ? Math.round((scope.row.actualDays / scope.row.shouldDays) * 100) : 0"
            :stroke-width="6"
            :color="scope.row.shouldDays > 0 && scope.row.actualDays / scope.row.shouldDays < 0.9 ? '#F56C6C' : '#67C23A'"
          />
        </template>
      </el-table-column>
    </el-table>
  </ContentWrap>
</template>

<script setup lang="ts">
import { AttendanceDailyApi } from '@/api/hr/attendance/daily'
import { AttendanceGroupApi } from '@/api/hr/attendance/group'
import download from '@/utils/download'

defineOptions({ name: 'AttendanceReport' })

const message = useMessage()
const { t } = useI18n()

const loading = ref(false)
const exportLoading = ref(false)
const groupList = ref<any[]>([])
const reportList = ref<any[]>([])
const queryParams = reactive({
  groupId: undefined,
  month: ''
})
const queryFormRef = ref()

const initMonth = () => {
  const now = new Date()
  queryParams.month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

const handleQuery = async () => {
  if (!queryParams.month) return
  loading.value = true
  try {
    const data = await AttendanceDailyApi.getMonthlyReport(queryParams)
    reportList.value = data || []
  } finally {
    loading.value = false
  }
}

const resetQuery = () => {
  queryFormRef.value.resetFields()
  initMonth()
  handleQuery()
}

const handleExport = async () => {
  try {
    await message.exportConfirm()
    exportLoading.value = true
    const data = await AttendanceDailyApi.exportDaily(queryParams)
    download.excel(data, t('hr.attendance.report.exportFileName', { month: queryParams.month }))
  } catch {
  } finally {
    exportLoading.value = false
  }
}

onMounted(async () => {
  initMonth()
  groupList.value = await AttendanceGroupApi.getGroupSimpleList()
  await handleQuery()
})
</script>
