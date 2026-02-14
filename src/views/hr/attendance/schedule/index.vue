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
      <el-form-item label="月份" prop="month">
        <el-date-picker
          v-model="queryParams.month"
          type="month"
          placeholder="选择月份"
          value-format="YYYY-MM"
          class="!w-200px"
          @change="loadSchedule"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="loadSchedule"><Icon icon="ep:search" class="mr-5px" /> 查询</el-button>
        <el-button
          type="primary"
          plain
          @click="openBatchForm"
          v-hasPermi="['attendance:schedule:create']"
          :disabled="!queryParams.groupId"
        >
          <Icon icon="ep:plus" class="mr-5px" /> 批量排班
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 排班日历 -->
  <ContentWrap>
    <div v-loading="loading">
      <div v-if="!queryParams.groupId" class="text-center text-gray-400 py-40px">
        请先选择考勤组
      </div>
      <el-table v-else :data="scheduleRows" border :show-overflow-tooltip="true">
        <el-table-column label="员工" prop="userName" width="120" fixed />
        <el-table-column
          v-for="day in monthDays"
          :key="day"
          :label="day + ''"
          :prop="'day_' + day"
          align="center"
          width="80"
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
  <Dialog title="批量排班" v-model="batchVisible" width="600px">
    <el-form ref="batchFormRef" :model="batchForm" :rules="batchRules" label-width="100px">
      <el-form-item label="日期范围" prop="dateRange">
        <el-date-picker
          v-model="batchForm.dateRange"
          type="daterange"
          value-format="YYYY-MM-DD"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          class="!w-1/1"
        />
      </el-form-item>
      <el-form-item label="班次" prop="shiftId">
        <el-select v-model="batchForm.shiftId" placeholder="请选择班次" class="!w-1/1">
          <el-option
            v-for="item in shiftList"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="适用人员" prop="userIds">
        <el-input
          v-model="batchForm.userIdsStr"
          placeholder="请输入人员 ID，用逗号分隔"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitBatch" type="primary" :loading="batchLoading">确 定</el-button>
      <el-button @click="batchVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { AttendanceGroupApi } from '@/api/attendance/group'
import { AttendanceScheduleApi } from '@/api/attendance/schedule'
import { AttendanceShiftApi, AttendanceShiftVO } from '@/api/attendance/shift'

defineOptions({ name: 'AttendanceSchedule' })

const message = useMessage()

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
  dateRange: [{ required: true, message: '请选择日期范围', trigger: 'change' }],
  shiftId: [{ required: true, message: '请选择班次', trigger: 'change' }]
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
    message.success('排班成功')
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
