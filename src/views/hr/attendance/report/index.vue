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
      <el-form-item label="考勤组" prop="groupId">
        <el-select
          v-model="queryParams.groupId"
          placeholder="请选择考勤组"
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
      <el-form-item label="月份" prop="month">
        <el-date-picker
          v-model="queryParams.month"
          type="month"
          placeholder="选择月份"
          value-format="YYYY-MM"
          class="!w-200px"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 查询</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button
          type="success"
          plain
          @click="handleExport"
          v-hasPermi="['attendance:report:export']"
          :loading="exportLoading"
        >
          <Icon icon="ep:download" class="mr-5px" /> 导出
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table
      v-loading="loading"
      :data="reportList"
      border
      :show-overflow-tooltip="true"
    >
      <el-table-column label="员工" prop="userName" width="120" fixed />
      <el-table-column label="部门" prop="deptName" width="120" />
      <el-table-column label="应出勤(天)" align="center" prop="shouldDays" width="100" />
      <el-table-column label="实出勤(天)" align="center" prop="actualDays" width="100" />
      <el-table-column label="迟到(次)" align="center" prop="lateTimes" width="90">
        <template #default="scope">
          <span :class="{ 'text-red-500': scope.row.lateTimes > 0 }">{{ scope.row.lateTimes }}</span>
        </template>
      </el-table-column>
      <el-table-column label="早退(次)" align="center" prop="earlyTimes" width="90">
        <template #default="scope">
          <span :class="{ 'text-red-500': scope.row.earlyTimes > 0 }">{{ scope.row.earlyTimes }}</span>
        </template>
      </el-table-column>
      <el-table-column label="缺卡(次)" align="center" prop="missTimes" width="90">
        <template #default="scope">
          <span :class="{ 'text-red-500': scope.row.missTimes > 0 }">{{ scope.row.missTimes }}</span>
        </template>
      </el-table-column>
      <el-table-column label="旷工(天)" align="center" prop="absentDays" width="90">
        <template #default="scope">
          <span :class="{ 'text-red-500': scope.row.absentDays > 0 }">{{ scope.row.absentDays }}</span>
        </template>
      </el-table-column>
      <el-table-column label="补卡(次)" align="center" prop="correctionTimes" width="90" />
      <el-table-column label="外勤(次)" align="center" prop="outsideTimes" width="90" />
      <el-table-column label="加班(h)" align="center" prop="overtimeHours" width="90" />
      <el-table-column label="工作时长(h)" align="center" prop="totalWorkHours" width="110" />
      <el-table-column label="出勤率" align="center" width="100">
        <template #default="scope">
          <el-progress
            :percentage="scope.row.shouldDays > 0 ? Math.round(scope.row.actualDays / scope.row.shouldDays * 100) : 0"
            :stroke-width="6"
            :color="scope.row.shouldDays > 0 && scope.row.actualDays / scope.row.shouldDays < 0.9 ? '#F56C6C' : '#67C23A'"
          />
        </template>
      </el-table-column>
    </el-table>
  </ContentWrap>
</template>

<script setup lang="ts">
import { AttendanceDailyApi } from '@/api/attendance/daily'
import { AttendanceGroupApi } from '@/api/attendance/group'
import download from '@/utils/download'

defineOptions({ name: 'AttendanceReport' })

const message = useMessage()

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
    download.excel(data, `考勤月报_${queryParams.month}.xls`)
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
