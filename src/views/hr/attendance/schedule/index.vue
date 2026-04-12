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
          :placeholder="t('hr.attendance.schedule.groupPlaceholder')"
          clearable
          class="!w-240px"
          @change="handleGroupChange"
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
          :placeholder="t('hr.attendance.schedule.monthPlaceholder')"
          value-format="YYYY-MM"
          class="!w-200px"
          @change="loadSchedule"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="loadSchedule">
          <Icon icon="ep:search" class="mr-5px" /> {{ t('common.search') }}
        </el-button>
        <el-button
          type="primary"
          plain
          @click="openBatchForm"
          v-hasPermi="['attendance:schedule:create']"
          :disabled="!queryParams.groupId"
        >
          <Icon icon="ep:plus" class="mr-5px" /> {{ t('hr.attendance.schedule.batchTitle') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 排班日历 -->
  <ContentWrap>
    <div v-loading="loading">
      <div v-if="!queryParams.groupId" class="text-center text-gray-400 py-40px">
        {{ t('hr.attendance.schedule.needGroupTip') }}
      </div>
        <el-table v-else :data="scheduleRows" border class="w-full" :show-overflow-tooltip="true">
        <el-table-column :label="t('hr.attendance.record.user')" prop="userName" min-width="140" fixed />
        <el-table-column
          v-for="day in monthDays"
          :key="day"
          :label="day + ''"
          :prop="'day_' + day"
          align="center"
          min-width="76"
        >
          <template #default="scope">
            <el-tag
              v-if="scope.row['day_' + day]"
              :type="scope.row['day_' + day] === '休' ? 'info' : ''"
              size="small"
            >
              {{ scope.row['day_' + day] }}
            </el-tag>
            <span v-else class="text-gray-300">-</span>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </ContentWrap>

  <!-- 批量排班弹窗 -->
  <Dialog :title="t('hr.attendance.schedule.batchTitle')" v-model="batchVisible" width="600px">
    <el-form ref="batchFormRef" :model="batchForm" :rules="batchRules" label-width="100px">
      <el-form-item :label="t('hr.attendance.schedule.dateRange')" prop="dateRange">
        <el-date-picker
          v-model="batchForm.dateRange"
          type="daterange"
          value-format="YYYY-MM-DD"
          :start-placeholder="t('hr.attendance.schedule.dateStartPlaceholder')"
          :end-placeholder="t('hr.attendance.schedule.dateEndPlaceholder')"
          class="!w-1/1"
        />
      </el-form-item>
      <el-form-item :label="t('hr.attendance.schedule.shift')" prop="shiftId">
        <el-select
          v-model="batchForm.shiftId"
          :placeholder="t('hr.attendance.schedule.shiftPlaceholder')"
          class="!w-1/1"
        >
          <el-option
            v-for="item in shiftList"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('hr.attendance.schedule.users')" prop="userIds">
        <el-input
          v-model="batchForm.userIdsStr"
          :placeholder="t('hr.attendance.schedule.userIdsPlaceholder')"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitBatch" type="primary" :loading="batchLoading">
        {{ t('common.ok') }}
      </el-button>
      <el-button @click="batchVisible = false">
        {{ t('common.cancel') }}
      </el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { AttendanceGroupApi } from '@/api/hr/attendance/group'
import { AttendanceScheduleApi } from '@/api/hr/attendance/schedule'
import { AttendanceShiftApi, AttendanceShiftVO } from '@/api/hr/attendance/shift'

defineOptions({ name: 'AttendanceSchedule' })

const message = useMessage()
const { t } = useI18n()

const loading = ref(false)
const groupList = ref<any[]>([])
const shiftList = ref<AttendanceShiftVO[]>([])
const queryParams = reactive({
  groupId: undefined as number | undefined,
  month: ''
})
const queryFormRef = ref()

// 日历表相关
const monthDays = ref<number[]>([])
const scheduleRows = ref<any[]>([])

/** 初始化月份 */
const initMonth = () => {
  const now = new Date()
  queryParams.month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

/** 根据月份生成天数 */
const generateMonthDays = () => {
  const [year, month] = queryParams.month.split('-').map(Number)
  const days = new Date(year, month, 0).getDate()
  monthDays.value = Array.from({ length: days }, (_, i) => i + 1)
}

/** 加载排班 */
const loadSchedule = async () => {
  if (!queryParams.groupId || !queryParams.month) return
  loading.value = true
  generateMonthDays()
  try {
    const data = await AttendanceScheduleApi.getScheduleList({
      groupId: queryParams.groupId,
      month: queryParams.month
    })
    // 构建行数据: {userName, day_1, day_2 ...}
    const userMap: Record<number, any> = {}
    const shiftMap: Record<number, string> = {}
    shiftList.value.forEach((s) => (shiftMap[s.id] = s.name))
    ;(data || []).forEach((item: any) => {
      if (!userMap[item.userId]) {
        userMap[item.userId] = { userName: item.userName || `用户${item.userId}`, userId: item.userId }
      }
      const day = new Date(item.scheduleDate).getDate()
      userMap[item.userId]['day_' + day] = shiftMap[item.shiftId] || '班'
    })
    scheduleRows.value = Object.values(userMap)
  } finally {
    loading.value = false
  }
}

/** 考勤组切换 */
const handleGroupChange = async () => {
  if (queryParams.groupId) {
    shiftList.value = await AttendanceShiftApi.getShiftList(queryParams.groupId)
    await loadSchedule()
  }
}

// --- 批量排班 ---
const batchVisible = ref(false)
const batchLoading = ref(false)
const batchForm = reactive({
  dateRange: [] as string[],
  shiftId: undefined as number | undefined,
  userIdsStr: ''
})
const batchRules = reactive({
  dateRange: [{ required: true, message: t('hr.attendance.schedule.dateRangeRequired'), trigger: 'change' }],
  shiftId: [{ required: true, message: t('hr.attendance.schedule.shiftRequired'), trigger: 'change' }]
})
const batchFormRef = ref()

const openBatchForm = () => {
  batchForm.dateRange = []
  batchForm.shiftId = undefined
  batchForm.userIdsStr = ''
  batchVisible.value = true
}

const submitBatch = async () => {
  await batchFormRef.value.validate()
  batchLoading.value = true
  try {
    const userIds = batchForm.userIdsStr
      .split(',')
      .map((s) => parseInt(s.trim()))
      .filter((n) => !isNaN(n))
    const records: any[] = []
    const start = new Date(batchForm.dateRange[0])
    const end = new Date(batchForm.dateRange[1])
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const dateStr = d.toISOString().split('T')[0]
      userIds.forEach((uid) => {
        records.push({
          groupId: queryParams.groupId,
          userId: uid,
          scheduleDate: dateStr,
          shiftId: batchForm.shiftId
        })
      })
    }
    await AttendanceScheduleApi.batchCreateSchedule(records)
    message.success(t('hr.attendance.schedule.batchSuccess'))
    batchVisible.value = false
    await loadSchedule()
  } finally {
    batchLoading.value = false
  }
}

/** 初始化 */
onMounted(async () => {
  initMonth()
  groupList.value = await AttendanceGroupApi.getGroupSimpleList()
})
</script>
