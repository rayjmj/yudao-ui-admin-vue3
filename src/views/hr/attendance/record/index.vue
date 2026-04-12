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
          :placeholder="t('hr.attendance.record.groupPlaceholder')"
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
      <el-form-item :label="t('hr.attendance.record.checkType')" prop="type">
        <el-select
          v-model="queryParams.type"
          :placeholder="t('hr.attendance.record.typePlaceholder')"
          clearable
          class="!w-160px"
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.ATTENDANCE_CHECK_TYPE)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('hr.attendance.record.checkStatus')" prop="status">
        <el-select
          v-model="queryParams.status"
          :placeholder="t('hr.attendance.record.statusPlaceholder')"
          clearable
          class="!w-160px"
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.ATTENDANCE_CHECK_STATUS)"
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
        <el-button
          type="success"
          plain
          @click="handleExport"
          v-hasPermi="['attendance:record:export']"
          :loading="exportLoading"
        >
          <Icon icon="ep:download" class="mr-5px" /> {{ t('hr.attendance.common.export') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" class="w-full" :show-overflow-tooltip="true">
      <el-table-column :label="t('hr.attendance.record.id')" align="center" prop="id" min-width="80" />
      <el-table-column :label="t('hr.attendance.record.user')" align="center" prop="userName" min-width="130">
        <template #default="scope">
          {{ scope.row.userName ?? scope.row.userId ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.attendance.record.dept')" align="center" prop="deptName" min-width="150">
        <template #default="scope">
          {{ scope.row.deptName ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.attendance.common.dateRange')" align="center" prop="attendanceDate" min-width="120">
        <template #default="scope">
          {{ formatAttendanceDate(scope.row.attendanceDate) }}
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.attendance.record.checkType')" align="center" prop="type" min-width="110">
        <template #default="scope">
          {{ getDictLabel(DICT_TYPE.ATTENDANCE_CHECK_TYPE, scope.row.type) || '-' }}
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.attendance.record.checkTime')" align="center" prop="checkTime" min-width="170">
        <template #default="scope">
          {{ formatCheckTime(scope.row.checkTime) }}
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.attendance.record.checkStatus')" align="center" prop="status" min-width="120">
        <template #default="scope">
          {{ getDictLabel(DICT_TYPE.ATTENDANCE_CHECK_STATUS, scope.row.status) || '-' }}
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.attendance.record.locationResult')" align="center" prop="locationResult" min-width="120">
        <template #default="scope">
          {{ getDictLabel(DICT_TYPE.ATTENDANCE_LOCATION_RESULT, scope.row.locationResult) || '-' }}
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.attendance.record.address')" align="center" prop="address" min-width="200" />
      <el-table-column :label="t('hr.attendance.record.source')" align="center" prop="source" min-width="110">
        <template #default="scope">
          {{ formatRecordSource(scope.row.source) }}
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.attendance.record.photo')" align="center" prop="photoUrl" min-width="88">
        <template #default="scope">
          <template v-if="scope.row.photoUrl">
            <a
              :href="scope.row.photoUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="attendance-photo-link"
            >
              <img
                :src="scope.row.photoUrl"
                referrerpolicy="no-referrer"
                class="attendance-photo-img"
                alt="打卡图"
                @error="($event.target as HTMLImageElement).style.display = 'none'; ($event.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden')"
              />
              <span class="attendance-photo-placeholder hidden">-</span>
            </a>
          </template>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.attendance.record.remark')" align="center" prop="remark" min-width="140" />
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
import { getIntDictOptions, getDictLabel, DICT_TYPE } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import { AttendanceRecordApi, AttendanceRecordVO } from '@/api/hr/attendance/record'
import { AttendanceGroupApi } from '@/api/hr/attendance/group'
import download from '@/utils/download'

defineOptions({ name: 'AttendanceRecord' })

const message = useMessage()
const { t } = useI18n()

const loading = ref(true)
const list = ref<AttendanceRecordVO[]>([])
const total = ref(0)
const exportLoading = ref(false)
const groupList = ref<any[]>([])
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  userId: undefined,
  groupId: undefined,
  type: undefined,
  status: undefined,
  attendanceDate: []
})
const queryFormRef = ref()

/** 考勤日期：后端可能为字符串 "2026-02-20" 或数组 [2026, 2, 20] */
function formatAttendanceDate(val: string | number[] | null | undefined): string {
  if (val == null) return ''
  if (Array.isArray(val) && val.length >= 3) {
    const [y, m, d] = val
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${y}-${pad(m)}-${pad(d)}`
  }
  if (typeof val === 'string') return val.substring(0, 10)
  return ''
}

/** 打卡时间：后端可能为时间戳数字或日期字符串 */
function formatCheckTime(val: number | string | null | undefined): string {
  if (val == null) return ''
  return dateFormatter(null, null, val)
}

/** 打卡来源 */
function formatRecordSource(source: number | null | undefined): string {
  if (source == null || source === undefined) return '-'
  if (source === 0) return t('hr.attendance.record.sourceApp')
  if (source === 1) return t('hr.attendance.record.sourceMachine')
  if (source === 2) return t('hr.attendance.record.sourceCorrection')
  if (source === 3) return t('hr.attendance.record.sourceSystem')
  return t('hr.attendance.record.sourceApp')
}

const getList = async () => {
  loading.value = true
  try {
    const data = await AttendanceRecordApi.getRecordPage(queryParams)
    // 兼容后端返回 list 或 rows，避免有 total 无列表时表格空白
    list.value = data.list ?? data.rows ?? []
    total.value = data.total ?? 0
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

const handleExport = async () => {
  try {
    await message.exportConfirm()
    exportLoading.value = true
    const data = await AttendanceRecordApi.exportRecord(queryParams)
    download.excel(data, t('hr.attendance.record.exportFileName'))
  } catch {
  } finally {
    exportLoading.value = false
  }
}

onMounted(async () => {
  await getList()
  groupList.value = await AttendanceGroupApi.getGroupSimpleList()
})
</script>

<style scoped>
.attendance-photo-link {
  display: inline-block;
  line-height: 0;
}
.attendance-photo-img {
  width: 40px;
  height: 40px;
  object-fit: cover;
  display: block;
  vertical-align: middle;
}
.attendance-photo-placeholder {
  display: inline-block;
  width: 40px;
  height: 40px;
  line-height: 40px;
  text-align: center;
  color: #9ca3af;
}
.attendance-photo-placeholder.hidden {
  display: none !important;
}
</style>
