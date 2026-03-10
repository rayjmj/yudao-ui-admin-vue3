<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item :label="t('hr.meeting.roomName')" prop="name">
        <el-input
          v-model="queryParams.name"
          :placeholder="t('hr.meeting.roomName')"
          clearable
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item :label="t('hr.meeting.roomLocation')" prop="location">
        <el-input
          v-model="queryParams.location"
          :placeholder="t('hr.meeting.roomLocation')"
          clearable
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item :label="t('hr.meeting.roomStatus')" prop="status">
        <el-select
          v-model="queryParams.status"
          :placeholder="t('hr.announcement.statusPlaceholder')"
          clearable
          class="!w-240px"
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.COMMON_STATUS)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery">
          <Icon icon="ep:search" class="mr-5px" /> {{ t('common.search') }}
        </el-button>
        <el-button @click="resetQuery">
          <Icon icon="ep:refresh" class="mr-5px" /> {{ t('common.reset') }}
        </el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['hr:meeting-room:create']">
          <Icon icon="ep:plus" class="mr-5px" /> {{ t('action.add') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" stripe row-key="id" @expand-change="(_, expandedRows) => expandedRows.forEach((r: any) => loadTodayBookingsForRow(r))">
      <el-table-column type="expand">
        <template #default="scope">
          <div class="px-4 py-2">
            <div class="text-sm text-secondary mb-2">{{ t('hr.meeting.todayBookingsTitle') }}</div>
            <div v-if="scope.row._bookingLoading" class="text-sm text-secondary">
              {{ t('hr.meeting.todayLoading') }}
            </div>
            <div v-else-if="!scope.row._todayBookings?.length" class="text-sm text-secondary">
              {{ t('hr.meeting.todayEmpty') }}
            </div>
            <ul v-else class="text-sm space-y-1">
              <li v-for="b in scope.row._todayBookings" :key="b.id">
                {{ formatTime(b.startTime) }} — {{ formatTime(b.endTime) }}
                <el-tag size="small" :type="getStatusTagType(b.status)" class="ml-2">{{ getStatusLabel(b.status) }}</el-tag>
                {{ b.title }}{{ b.bookerName ? `（${b.bookerName}）` : '' }}
              </li>
            </ul>
          </div>
        </template>
      </el-table-column>
      <el-table-column :label="t('common.index')" align="center" prop="id" width="80" />
      <el-table-column :label="t('hr.meeting.roomName')" align="center" prop="name" min-width="120" />
      <el-table-column :label="t('hr.meeting.roomLocation')" align="center" prop="location" width="120" />
      <el-table-column :label="t('hr.meeting.roomCapacity')" align="center" prop="capacity" width="80" />
      <el-table-column :label="t('hr.meeting.roomEquipment')" align="center" prop="equipment" min-width="120" show-overflow-tooltip />
      <el-table-column :label="t('hr.meeting.roomStatus')" align="center" prop="status" width="80">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.COMMON_STATUS" :value="scope.row.status" />
        </template>
      </el-table-column>
      <el-table-column :label="t('common.sort')" align="center" prop="sort" width="70" />
      <el-table-column :label="t('common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" width="180" />
      <el-table-column :label="t('common.operate')" align="center" width="160" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['hr:meeting-room:update']">
            {{ t('action.edit') }}
          </el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['hr:meeting-room:delete']">
            {{ t('action.delete') }}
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

  <MeetingRoomForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { getIntDictOptions, DICT_TYPE } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import { MeetingRoomApi, MeetingRoomVO } from '@/api/hr/meetingRoom'
import { MeetingBookingApi, type MeetingBookingByRoomVO } from '@/api/hr/meetingBooking'
import MeetingRoomForm from './MeetingRoomForm.vue'

defineOptions({ name: 'HrMeetingRoom' })

const { t } = useI18n()

const getStatusLabel = (status: number) => {
  const map: Record<number, string> = {
    0: t('hr.meeting.bookingStatus.canceled'),
    1: t('hr.meeting.bookingStatus.booked'),
    2: t('hr.meeting.bookingStatus.signedIn'),
    3: t('hr.meeting.bookingStatus.finished')
  }
  return map[status] ?? t('hr.meeting.bookingStatus.unknown')
}
const getStatusTagType = (status: number): 'info' | 'success' | 'warning' | 'danger' => {
  const m: Record<number, 'info' | 'success' | 'warning' | 'danger'> = { 0: 'info', 1: 'success', 2: 'warning', 3: 'info' }
  return m[status] ?? 'info'
}
const formatTime = (s: string) => {
  if (!s) return '--'
  const d = new Date(s)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

const message = useMessage()

const loading = ref(true)
const list = ref<(MeetingRoomVO & { _todayBookings?: MeetingBookingByRoomVO[]; _bookingLoading?: boolean })[]>([])
const total = ref(0)
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  name: undefined as string | undefined,
  location: undefined as string | undefined,
  status: undefined as number | undefined
})
const queryFormRef = ref()

const loadTodayBookingsForRow = async (
  row: MeetingRoomVO & { _todayBookings?: MeetingBookingByRoomVO[]; _bookingLoading?: boolean }
) => {
  if (row._todayBookings !== undefined) return
  row._bookingLoading = true
  try {
    const today = new Date().toISOString().slice(0, 10)
    const data = await MeetingBookingApi.listByRoom({ roomId: row.id!, date: today })
    row._todayBookings = Array.isArray(data) ? data : []
  } catch {
    row._todayBookings = []
  } finally {
    row._bookingLoading = false
  }
}

const getList = async () => {
  loading.value = true
  try {
    const data = await MeetingRoomApi.getPage(queryParams)
    const rows = (data.list || []).map((r: MeetingRoomVO) => ({ ...r, _todayBookings: undefined, _bookingLoading: undefined }))
    list.value = rows
    total.value = data.total || 0
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

const resetQuery = () => {
  queryFormRef.value?.resetFields()
  handleQuery()
}

const formRef = ref<InstanceType<typeof MeetingRoomForm>>()
const openForm = (type: string, id?: number) => {
  formRef.value?.open(type, id)
}

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await MeetingRoomApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(() => {
  getList()
})
</script>
