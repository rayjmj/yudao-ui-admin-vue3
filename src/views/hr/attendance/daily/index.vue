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
      <el-form-item :label="t('hr.attendance.record.user')" prop="userId">
        <el-input
          v-model="queryParams.userId"
          :placeholder="t('hr.attendance.record.userIdPlaceholder')"
          clearable
          @keyup.enter="handleQuery"
          class="!w-160px"
        />
      </el-form-item>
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
      <el-form-item :label="t('hr.attendance.daily.result')" prop="result">
        <el-select
          v-model="queryParams.result"
          :placeholder="t('hr.attendance.daily.result')"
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
      <el-form-item :label="t('hr.attendance.common.dateRange')" prop="attendanceDate">
        <el-date-picker
          v-model="queryParams.attendanceDate"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          :start-placeholder="t('hr.attendance.record.dateStartPlaceholder')"
          :end-placeholder="t('hr.attendance.record.dateEndPlaceholder')"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery">
          <Icon icon="ep:search" class="mr-5px" /> {{ t('common.search') }}
        </el-button>
        <el-button @click="resetQuery">
          <Icon icon="ep:refresh" class="mr-5px" /> {{ t('common.reset') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 统计卡片 -->
  <el-row :gutter="16" class="mb-16px">
    <el-col :span="6">
      <el-card shadow="hover">
        <template #header>
          <div class="flex items-center justify-between">
            <span class="text-sm text-gray-500">{{ t('hr.attendance.daily.statsShould') }}</span>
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
            <span class="text-sm text-gray-500">{{ t('hr.attendance.daily.statsActual') }}</span>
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
            <span class="text-sm text-gray-500">{{ t('hr.attendance.daily.statsAbnormal') }}</span>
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
            <span class="text-sm text-gray-500">{{ t('hr.attendance.daily.statsRate') }}</span>
            <Icon icon="ep:data-analysis" class="text-orange-400" />
          </div>
        </template>
        <div class="text-2xl font-bold text-orange-600">{{ stats.attendanceRate }}%</div>
      </el-card>
    </el-col>
  </el-row>

  <ContentWrap>
    <el-table
      v-loading="loading"
      :data="list"
      :stripe="true"
      class="w-full"
      :show-overflow-tooltip="true"
    >
      <el-table-column :label="t('hr.attendance.record.user')" align="center" prop="userName" min-width="130" />
      <el-table-column :label="t('hr.attendance.record.dept')" align="center" prop="deptName" min-width="150" />
      <el-table-column :label="t('hr.attendance.common.dateRange')" align="center" prop="attendanceDate" min-width="120">
        <template #default="scope">
          {{ formatAttendanceDate(scope.row.attendanceDate) }}
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.attendance.daily.checkIn')" align="center" min-width="110">
        <template #default="scope">
          <span v-if="scope.row.checkInTime">{{ formatClockHm(scope.row.checkInTime) }}</span>
          <el-tag v-else type="danger" size="small">
            {{ t('hr.attendance.daily.missTimes') }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.attendance.daily.checkInStatus')" align="center" min-width="120">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.ATTENDANCE_CHECK_STATUS" :value="scope.row.checkInStatus" />
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.attendance.daily.checkOut')" align="center" min-width="110">
        <template #default="scope">
          <span v-if="scope.row.checkOutTime">{{ formatClockHm(scope.row.checkOutTime) }}</span>
          <el-tag v-else type="danger" size="small">
            {{ t('hr.attendance.daily.missTimes') }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.attendance.daily.checkOutStatus')" align="center" min-width="120">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.ATTENDANCE_CHECK_STATUS" :value="scope.row.checkOutStatus" />
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.attendance.daily.workHours')" align="center" prop="workHours" min-width="110">
        <template #default="scope">
          {{ scope.row.workHours ? scope.row.workHours + 'h' : '-' }}
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.attendance.daily.dayResult')" align="center" prop="result" min-width="110">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.ATTENDANCE_DAILY_RESULT" :value="scope.row.result" />
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.attendance.daily.confirmed')" align="center" prop="confirmed" min-width="100">
        <template #default="scope">
          <el-tag :type="scope.row.confirmed ? 'success' : 'warning'" size="small">
            {{ scope.row.confirmed ? t('hr.attendance.daily.yes') : t('hr.attendance.daily.no') }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('common.operate')" align="center" min-width="110" fixed="right">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="handleConfirm(scope.row)"
            v-if="!scope.row.confirmed"
            v-hasPermi="['attendance:daily:update']"
          >
            {{ t('action.ok') }}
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
import { dateFormatter } from '@/utils/formatTime'
import { AttendanceDailyApi, AttendanceDailyVO } from '@/api/hr/attendance/daily'
import { AttendanceGroupApi } from '@/api/hr/attendance/group'

defineOptions({ name: 'AttendanceDaily' })

const message = useMessage()
const { t } = useI18n()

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

/** 与打卡记录页一致：后端可能返回字符串、时间戳或 LocalDate 数组 [y,m,d] */
function formatAttendanceDate(val: string | number | number[] | null | undefined): string {
  if (val == null) return ''
  if (Array.isArray(val) && val.length >= 3) {
    const [y, m, d] = val
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${y}-${pad(m)}-${pad(d)}`
  }
  if (typeof val === 'number') {
    const s = dateFormatter(null, null, val)
    return s ? s.substring(0, 10) : ''
  }
  if (typeof val === 'string') return val.substring(0, 10)
  return ''
}

/** 取 HH:mm：支持 "yyyy-MM-dd HH:mm:ss" 字符串、时间戳 */
function formatClockHm(val: string | number | null | undefined): string {
  if (val == null || val === '') return ''
  if (typeof val === 'string') {
    if (val.length >= 16) return val.substring(11, 16)
    return val
  }
  const s = dateFormatter(null, null, val)
  return s.length >= 16 ? s.substring(11, 16) : s
}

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
    await message.confirm(t('hr.attendance.daily.confirmTitle'))
    await AttendanceDailyApi.confirmDaily({ id: row.id })
    message.success(t('hr.attendance.daily.confirmSuccess'))
    await getList()
  } catch {}
}

onMounted(async () => {
  await getList()
  groupList.value = await AttendanceGroupApi.getGroupSimpleList()
})
</script>
