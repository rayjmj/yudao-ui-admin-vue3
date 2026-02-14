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
      <el-form-item label="员工" prop="userId">
        <el-input
          v-model="queryParams.userId"
          placeholder="请输入员工 ID"
          clearable
          @keyup.enter="handleQuery"
          class="!w-160px"
        />
      </el-form-item>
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
      <el-form-item label="考勤结果" prop="result">
        <el-select
          v-model="queryParams.result"
          placeholder="请选择结果"
          clearable
          class="!w-160px"
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.ATTENDANCE_DAILY_RESULT)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="日期范围" prop="attendanceDate">
        <el-date-picker
          v-model="queryParams.attendanceDate"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 统计卡片 -->
  <el-row :gutter="16" class="mb-16px">
    <el-col :span="6">
      <el-card shadow="hover">
        <template #header>
          <div class="flex items-center justify-between">
            <span class="text-sm text-gray-500">应出勤</span>
            <Icon icon="ep:user" class="text-blue-400" />
          </div>
        </template>
        <div class="text-2xl font-bold">{{ stats.shouldAttend }}</div>
      </el-card>
    </el-col>
    <el-col :span="6">
      <el-card shadow="hover">
        <template #header>
          <div class="flex items-center justify-between">
            <span class="text-sm text-gray-500">实际出勤</span>
            <Icon icon="ep:check" class="text-green-400" />
          </div>
        </template>
        <div class="text-2xl font-bold text-green-600">{{ stats.actualAttend }}</div>
      </el-card>
    </el-col>
    <el-col :span="6">
      <el-card shadow="hover">
        <template #header>
          <div class="flex items-center justify-between">
            <span class="text-sm text-gray-500">异常</span>
            <Icon icon="ep:warning" class="text-red-400" />
          </div>
        </template>
        <div class="text-2xl font-bold text-red-600">{{ stats.abnormal }}</div>
      </el-card>
    </el-col>
    <el-col :span="6">
      <el-card shadow="hover">
        <template #header>
          <div class="flex items-center justify-between">
            <span class="text-sm text-gray-500">出勤率</span>
            <Icon icon="ep:data-analysis" class="text-orange-400" />
          </div>
        </template>
        <div class="text-2xl font-bold text-orange-600">{{ stats.attendanceRate }}%</div>
      </el-card>
    </el-col>
  </el-row>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="员工" align="center" prop="userName" width="120" />
      <el-table-column label="部门" align="center" prop="deptName" width="120" />
      <el-table-column label="考勤日期" align="center" prop="attendanceDate" width="120">
        <template #default="scope">
          {{ scope.row.attendanceDate?.substring(0, 10) }}
        </template>
      </el-table-column>
      <el-table-column label="上班打卡" align="center" width="100">
        <template #default="scope">
          <span v-if="scope.row.checkInTime">{{ scope.row.checkInTime?.substring(11, 16) }}</span>
          <el-tag v-else type="danger" size="small">缺卡</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="上班状态" align="center" width="100">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.ATTENDANCE_CHECK_STATUS" :value="scope.row.checkInStatus" />
        </template>
      </el-table-column>
      <el-table-column label="下班打卡" align="center" width="100">
        <template #default="scope">
          <span v-if="scope.row.checkOutTime">{{ scope.row.checkOutTime?.substring(11, 16) }}</span>
          <el-tag v-else type="danger" size="small">缺卡</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="下班状态" align="center" width="100">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.ATTENDANCE_CHECK_STATUS" :value="scope.row.checkOutStatus" />
        </template>
      </el-table-column>
      <el-table-column label="工作时长" align="center" prop="workHours" width="100">
        <template #default="scope">
          {{ scope.row.workHours ? scope.row.workHours + 'h' : '-' }}
        </template>
      </el-table-column>
      <el-table-column label="当日结果" align="center" prop="result" width="100">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.ATTENDANCE_DAILY_RESULT" :value="scope.row.result" />
        </template>
      </el-table-column>
      <el-table-column label="已确认" align="center" prop="confirmed" width="80">
        <template #default="scope">
          <el-tag :type="scope.row.confirmed ? 'success' : 'warning'" size="small">
            {{ scope.row.confirmed ? '是' : '否' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="100">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="handleConfirm(scope.row)"
            v-if="!scope.row.confirmed"
            v-hasPermi="['attendance:daily:update']"
          >
            确认
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>
</template>

<script setup lang="ts">
import { getIntDictOptions, DICT_TYPE } from '@/utils/dict'
import { AttendanceDailyApi, AttendanceDailyVO } from '@/api/attendance/daily'
import { AttendanceGroupApi } from '@/api/attendance/group'

defineOptions({ name: 'AttendanceDaily' })

const message = useMessage()

const loading = ref(true)
const list = ref<AttendanceDailyVO[]>([])
const total = ref(0)
const groupList = ref<any[]>([])
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  userId: undefined,
  groupId: undefined,
  result: undefined,
  attendanceDate: []
})
const queryFormRef = ref()

// 简单统计
const stats = computed(() => {
  const shouldAttend = total.value
  const actualAttend = list.value.filter((d) => d.result === 0).length
  const abnormal = list.value.filter((d) => d.result === 1).length
  const rate = shouldAttend > 0 ? Math.round((actualAttend / shouldAttend) * 100) : 0
  return { shouldAttend, actualAttend, abnormal, attendanceRate: rate }
})

const getList = async () => {
  loading.value = true
  try {
    const data = await AttendanceDailyApi.getDailyPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

const handleConfirm = async (row: AttendanceDailyVO) => {
  try {
    await message.confirm('确认该条考勤记录？')
    await AttendanceDailyApi.confirmDaily({ id: row.id })
    message.success('确认成功')
    await getList()
  } catch {}
}

onMounted(async () => {
  await getList()
  groupList.value = await AttendanceGroupApi.getGroupSimpleList()
})
</script>
