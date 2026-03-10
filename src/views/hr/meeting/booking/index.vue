<template>
  <ContentWrap class="meeting-merged">
    <!-- 顶部标题栏 -->
    <div class="meeting-header">
      <span class="meeting-title">{{ t('hr.meeting.meetingRoom') }}</span>
    </div>

    <!-- 日期选择：月年 + 左右箭头 + 星期 + 日期条 -->
    <div class="date-section">
      <div class="date-header">
        <el-button
          link
          type="primary"
          class="date-nav-btn"
          @click="prevWeek"
        >
          <Icon icon="ep:arrow-left" />
        </el-button>
        <div class="month-year">
          <span class="month">{{ selectedMonth }}{{ t('hr.meeting.month') }}</span>
          <span class="year">{{ selectedYear }}{{ t('hr.meeting.year') }}</span>
        </div>
        <el-button
          link
          type="primary"
          class="date-nav-btn"
          @click="nextWeek"
        >
          <Icon icon="ep:arrow-right" />
        </el-button>
      </div>
      <div class="weekdays">
        <span v-for="w in weekdays" :key="w" class="weekday">{{ w }}</span>
      </div>
      <div class="dates-row">
        <div
          v-for="d in dateOptions"
          :key="d.value"
          class="date-cell"
          :class="{ 
            selected: d.value === selectedDate, 
            weekend: d.weekend,
            past: isDatePast(d.value)
          }"
          @click="selectedDate = d.value"
        >
          {{ d.day }}
        </div>
      </div>
    </div>

    <!-- 预订状态图例 -->
    <div class="legend">
      <span class="legend-item"><i class="box available"></i> {{ t('hr.meeting.legendAvailable') }}</span>
      <span class="legend-item"><i class="box booked"></i> {{ t('hr.meeting.legendBooked') }}</span>
      <span class="legend-item"><i class="box pending"></i> {{ t('hr.meeting.legendPending') }}</span>
      <span class="legend-item"><i class="box mine"></i> {{ t('hr.meeting.legendMine') }}</span>
    </div>

    <el-tabs v-model="activeTab" class="meeting-tabs">
      <!-- Tab：会议室（时间轴列表） -->
      <el-tab-pane :label="t('hr.meeting.meetingRoom')" name="rooms">
        <div v-loading="loadingRooms" class="room-list">
          <div v-for="room in roomList" :key="room.id" class="room-card">
            <div class="room-head">
              <span class="room-name">
                {{ room.name }}
                <el-tag v-if="room.needApproval" type="warning" class="ml-2">
                  {{ t('hr.meeting.pending') }}
                </el-tag>
              </span>
              <span class="room-status">
                <dict-tag :type="DICT_TYPE.COMMON_STATUS" :value="room.status" />
              </span>
              <el-button 
                v-if="!isSelectedDatePast" 
                type="primary" 
                link 
                class="book-btn" 
                @click="openBookDialog(room)"
              >
                {{ t('hr.meeting.nowBooking') }}
              </el-button>
            </div>
            <div class="room-meta">
              <Icon icon="ep:user" class="meta-icon" />
              <span>{{ t('hr.meeting.canHold', { count: room.capacity ?? 0 }) }}</span>
            </div>
            <!-- 当日时间轴 8:00-23:00 -->
            <div class="timeline-wrap">
              <div class="timeline-labels">
                <span>8:00</span>
                <span>13:00</span>
                <span>18:00</span>
                <span>23:00</span>
              </div>
              <div class="timeline-bar" :title="t('hr.meeting.timeAxisTips')">
                <div
                  v-for="seg in getRoomSegments(room.id)"
                  :key="seg.id"
                  class="timeline-segment"
                  :class="seg.type"
                  :style="{ left: seg.left + '%', width: Math.max(seg.width, 2) + '%' }"
                >
                  <el-tooltip
                    placement="top"
                    :show-after="200"
                    effect="dark"
                    raw-content
                  >
                    <template #content>
                      <div class="segment-tooltip">
                        <div class="segment-tooltip-title">
                          {{ seg.title || t('hr.meeting.nowBooking') }}
                        </div>
                        <div class="segment-tooltip-time">{{ seg.timeText }}</div>
                        <div class="segment-tooltip-who">{{ seg.typeLabel }}</div>
                        <div v-if="seg.bookerName" class="segment-tooltip-booker">{{ seg.bookerName }}</div>
                      </div>
                    </template>
                    <div class="timeline-segment-inner"></div>
                  </el-tooltip>
                </div>
              </div>
            </div>
          </div>
          <div v-if="roomList.length === 0 && !loadingRooms" class="empty-tip">
            {{ t('hr.meeting.noRoomToday') }}
          </div>
        </div>
      </el-tab-pane>

      <!-- Tab：我的预约 -->
      <el-tab-pane :label="t('hr.meeting.myBooking')" name="mine">
        <div class="my-list-wrap">
          <el-table v-loading="loadingMine" :data="listMine" stripe>
            <el-table-column :label="t('hr.meeting.mineTab.room')" prop="roomName" width="120" />
            <el-table-column
              :label="t('hr.meeting.mineTab.subject')"
              prop="title"
              min-width="140"
              show-overflow-tooltip
            />
            <el-table-column
              :label="t('hr.meeting.mineTab.startTime')"
              prop="startTime"
              :formatter="dateFormatter"
              width="180"
            />
            <el-table-column
              :label="t('hr.meeting.mineTab.endTime')"
              prop="endTime"
              :formatter="dateFormatter"
              width="180"
            />
            <el-table-column :label="t('hr.meeting.mineTab.status')" prop="status" width="90">
              <template #default="scope">
                <el-tag :type="getStatusTagType(getEffectiveStatus(scope.row))">{{ getStatusLabel(getEffectiveStatus(scope.row)) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column :label="t('common.operate')" width="140" fixed="right">
              <template #default="scope">
                <el-button
                  v-if="canSignIn(scope.row)"
                  link
                  type="primary"
                  @click="handleSignInMine(scope.row)"
                >
                  {{ t('hr.meeting.mineTab.signIn') }}
                </el-button>
                <el-button
                  v-else-if="canCancel(scope.row)"
                  link
                  type="danger"
                  @click="handleCancelMine(scope.row)"
                >
                  {{ t('hr.meeting.mineTab.cancel') }}
                </el-button>
                <span v-else>-</span>
              </template>
            </el-table-column>
          </el-table>
          <Pagination
            :total="totalMine"
            v-model:page="queryParamsMine.pageNo"
            v-model:limit="queryParamsMine.pageSize"
            @pagination="getListMine"
          />
        </div>
      </el-tab-pane>
    </el-tabs>

    <!-- 立即预定 弹窗 -->
    <Dialog v-model="bookDialogVisible" :title="t('hr.meeting.bookingDialogTitle')" width="550px">
      <el-form ref="bookFormRef" :model="bookForm" :rules="bookRules" label-width="90px">
        <el-form-item :label="t('hr.meeting.bookingForm.room')">
          <span>{{ bookForm.roomName }}</span>
        </el-form-item>
        <el-form-item :label="t('hr.meeting.bookingForm.date')">
          <span>{{ bookForm.bookingDate }}</span>
        </el-form-item>
        
        <!-- 已占用时间段提示 -->
        <el-form-item v-if="occupiedSlots.length > 0" :label="t('hr.meeting.bookedSlotsLabel')">
          <div class="occupied-slots-info">
            <div v-for="(slot, idx) in occupiedSlots" :key="idx" class="slot-item">
              <el-tag type="warning" size="small">
                {{ formatTimeOnly(slot.startTime) }} - {{ formatTimeOnly(slot.endTime) }}
              </el-tag>
              <span class="slot-title">{{ slot.title || t('hr.meeting.defaultTitle') }}</span>
            </div>
          </div>
        </el-form-item>
        <el-form-item v-else :label="t('hr.meeting.available')">
          <span style="color: #67c23a; font-size: 13px;">
            {{ t('hr.meeting.allDayAvailable') }}
          </span>
        </el-form-item>
        
        <el-form-item :label="t('hr.meeting.bookingForm.title')" prop="title">
          <el-input
            v-model="bookForm.title"
            :placeholder="t('hr.meeting.bookingForm.titlePlaceholder')"
            maxlength="128"
            show-word-limit
          />
        </el-form-item>
        <el-form-item :label="t('hr.meeting.bookingForm.startTime')" prop="startTime">
          <el-time-picker
            v-model="bookForm.startTime"
            value-format="HH:mm:ss"
            format="HH:mm"
            :placeholder="t('hr.meeting.bookingForm.startTimePlaceholder')"
            class="!w-full"
            :disabled-hours="disabledHours"
            :disabled-minutes="disabledMinutesStart"
          />
        </el-form-item>
        <el-form-item :label="t('hr.meeting.bookingForm.endTime')" prop="endTime">
          <el-time-picker
            v-model="bookForm.endTime"
            value-format="HH:mm:ss"
            format="HH:mm"
            :placeholder="t('hr.meeting.bookingForm.endTimePlaceholder')"
            class="!w-full"
            :disabled-hours="disabledHours"
            :disabled-minutes="disabledMinutesEnd"
          />
        </el-form-item>
        <el-form-item :label="t('hr.meeting.bookingForm.remark')" prop="remark">
          <el-input
            v-model="bookForm.remark"
            type="textarea"
            :placeholder="t('hr.meeting.bookingForm.remarkPlaceholder')"
            :rows="2"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="bookDialogVisible = false">
          {{ t('common.cancel') }}
        </el-button>
        <el-button type="primary" :loading="bookSubmitting" @click="submitBook">
          {{ t('common.ok') }}
        </el-button>
      </template>
    </Dialog>
  </ContentWrap>
</template>

<script setup lang="ts">
import { DICT_TYPE } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import { useUserStore } from '@/store/modules/user'
import { MeetingRoomApi } from '@/api/hr/meetingRoom'
import {
  MeetingBookingApi,
  type MeetingBookingVO,
  type MeetingBookingByRoomVO
} from '@/api/hr/meetingBooking'

defineOptions({ name: 'HrMeetingMerged' })

const message = useMessage()
const userStore = useUserStore()
const currentUserId = computed(() => userStore.getUser?.id ?? 0)
const { t } = useI18n()

const weekdays = computed(() => (t('hr.meeting.weekdays') as unknown as string[]) || ['日', '一', '二', '三', '四', '五', '六'])

const selectedDate = ref(formatDateForPicker(new Date()))
const selectedMonth = computed(() => {
  const d = parseSelectedDate(selectedDate.value)
  return d.getMonth() + 1
})
const selectedYear = computed(() => {
  const d = parseSelectedDate(selectedDate.value)
  return d.getFullYear()
})

function formatDateForPicker(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function parseSelectedDate(s: string): Date {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

// 判断选中的日期是否是过去的日期
const isSelectedDatePast = computed(() => {
  const selected = parseSelectedDate(selectedDate.value)
  const today = new Date()
  // 只比较日期部分，不比较时间
  today.setHours(0, 0, 0, 0)
  selected.setHours(0, 0, 0, 0)
  return selected < today
})

const dateOptions = computed(() => {
  const base = parseSelectedDate(selectedDate.value)
  const dayOfWeek = base.getDay()
  const start = new Date(base)
  start.setDate(start.getDate() - dayOfWeek)
  const arr: { value: string; day: number; weekend: boolean }[] = []
  for (let i = 0; i < 7; i++) {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    const value = formatDateForPicker(d)
    const day = d.getDate()
    const weekend = d.getDay() === 0 || d.getDay() === 6
    arr.push({ value, day, weekend })
  }
  return arr
})

const prevWeek = () => {
  const d = parseSelectedDate(selectedDate.value)
  d.setDate(d.getDate() - 7)
  selectedDate.value = formatDateForPicker(d)
}

const nextWeek = () => {
  const d = parseSelectedDate(selectedDate.value)
  d.setDate(d.getDate() + 7)
  selectedDate.value = formatDateForPicker(d)
}

// 判断指定日期是否是过去的日期
function isDatePast(dateStr: string): boolean {
  const date = parseSelectedDate(dateStr)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  date.setHours(0, 0, 0, 0)
  return date < today
}

const activeTab = ref<'rooms' | 'mine'>('rooms')
const loadingRooms = ref(false)
const roomList = ref<any[]>([])
const bookingsByRoom = ref<Record<number, MeetingBookingByRoomVO[]>>({})

const DAY_START = 8
const DAY_END = 23
const TOTAL_MINUTES = (DAY_END - DAY_START) * 60

function toMinutes(str: string): number {
  const d = new Date(str)
  return d.getHours() * 60 + d.getMinutes()
}

function formatSegmentTime(start: string, end: string): string {
  const fmt = (s: string) => {
    const d = new Date(s)
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
  }
  return `${fmt(start)} - ${fmt(end)}`
}

function getRoomSegments(roomId: number) {
  const list = bookingsByRoom.value[roomId] ?? []
  const typeLabels: Record<string, string> = {
    mine: t('hr.meeting.mine'),
    pending: t('hr.meeting.pending'),
    booked: t('hr.meeting.booked')
  }
  let idx = 0
  return list
    .filter((b) => b.status !== 0)
    .map((b) => {
      const startM = toMinutes(b.startTime)
      const endM = toMinutes(b.endTime)
      const left = Math.max(0, startM - DAY_START * 60)
      const right = Math.min(TOTAL_MINUTES, endM - DAY_START * 60)
      const width = Math.max(0, right - left)
      const isMine = b.bookerId != null && b.bookerId === currentUserId.value
      const type = isMine ? 'mine' : (b.status === 2 ? 'pending' : 'booked')
      return {
        id: `b-${b.id}-${idx++}`,
        left: (left / TOTAL_MINUTES) * 100,
        width: (width / TOTAL_MINUTES) * 100,
        type,
        title: b.title,
        timeText: formatSegmentTime(b.startTime, b.endTime),
        typeLabel: typeLabels[type] || type,
        bookerName: b.bookerName
      }
    })
}

const loadRoomsAndBookings = async () => {
  loadingRooms.value = true
  try {
    const res = await MeetingRoomApi.getPage({ pageNo: 1, pageSize: 100 })
    // 请求层已返回 res.data，故 res 为 { total, list }
    const list = res?.list ?? []
    // status 0=开启 1=禁用（CommonStatusEnum），仅展示开启状态
    roomList.value = list.filter((r: any) => r.status === 0)
    const dateStr = selectedDate.value
    const map: Record<number, MeetingBookingByRoomVO[]> = {}
    await Promise.all(
      roomList.value.map(async (r: any) => {
        try {
          const raw = await MeetingBookingApi.listByRoom({ roomId: r.id, date: dateStr })
          // 兼容 { data: [...] }、{ list: [...] }、直接数组
          let list: any[] = []
          if (Array.isArray(raw)) {
            list = raw
          } else if (Array.isArray(raw?.data)) {
            list = raw.data
          } else if (Array.isArray(raw?.list)) {
            list = raw.list
          }
          map[r.id] = list
          console.log(`[会议室${r.id}] ${dateStr} 预约数据:`, list)
          if (list.length > 0 && (list[0].startTime === 0 || list[0].endTime === 0)) {
            console.error('⚠️⚠️⚠️ 后端数据错误：时间字段为 0！这是后端问题，需要后端修复！', list[0])
          }
        } catch (err) {
          console.error(`[会议室${r.id}] 加载预约失败:`, err)
          map[r.id] = []
        }
      })
    )
    bookingsByRoom.value = map
  } finally {
    loadingRooms.value = false
  }
}

watch(selectedDate, () => {
  if (activeTab.value === 'rooms') loadRoomsAndBookings()
})

watch(activeTab, (tab) => {
  if (tab === 'rooms') loadRoomsAndBookings()
  else getListMine()
})

const bookDialogVisible = ref(false)
const bookFormRef = ref()
const bookSubmitting = ref(false)
const bookForm = ref({
  roomId: undefined as number | undefined,
  roomName: '',
  bookingDate: '',
  title: '',
  startTime: '',
  endTime: '',
  remark: ''
})
const bookRules = {
  title: [{ required: true, message: t('hr.meeting.bookingForm.titleRequired'), trigger: 'blur' }],
  startTime: [{ required: true, message: t('hr.meeting.bookingForm.startTimeRequired'), trigger: 'change' }],
  endTime: [{ required: true, message: t('hr.meeting.bookingForm.endTimeRequired'), trigger: 'change' }]
}

const occupiedSlots = computed(() => {
  if (!bookForm.value.roomId) return []
  const list = bookingsByRoom.value[bookForm.value.roomId] ?? []
  return list.filter(b => b.status !== 0).map(b => ({
    startTime: b.startTime,
    endTime: b.endTime,
    title: b.title || t('hr.meeting.mineTab.subject')
  }))
})

function formatTimeOnly(dateTimeStr: string): string {
  if (!dateTimeStr) return ''
  const d = new Date(dateTimeStr)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

const disabledHours = () => {
  if (!occupiedSlots.value.length) return []
  const set = new Set<number>()
  for (const b of occupiedSlots.value) {
    const s = new Date(b.startTime)
    const e = new Date(b.endTime)
    const startMin = s.getHours() * 60 + s.getMinutes()
    const endMin = e.getHours() * 60 + e.getMinutes()
    for (let m = startMin; m < endMin; m++) set.add(Math.floor(m / 60))
  }
  return Array.from(set)
}

const disabledMinutesStart = (hour: number) => {
  if (!occupiedSlots.value.length) return []
  const set = new Set<number>()
  for (const b of occupiedSlots.value) {
    const s = new Date(b.startTime)
    const e = new Date(b.endTime)
    const sh = s.getHours()
    const sm = s.getMinutes()
    const eh = e.getHours()
    const em = e.getMinutes()
    if (hour < sh || hour > eh) continue
    if (hour === sh && hour === eh) for (let m = sm; m < em; m++) set.add(m)
    else if (hour === sh) for (let m = sm; m < 60; m++) set.add(m)
    else if (hour === eh) for (let m = 0; m < em; m++) set.add(m)
    else for (let m = 0; m < 60; m++) set.add(m)
  }
  return Array.from(set)
}

const disabledMinutesEnd = (hour: number) => disabledMinutesStart(hour)

function openBookDialog(room: any) {
  bookForm.value = {
    roomId: room.id,
    roomName: room.name,
    bookingDate: selectedDate.value,
    title: '',
    startTime: '09:00:00',
    endTime: '10:00:00',
    remark: ''
  }
  bookDialogVisible.value = true
}

async function submitBook() {
  await bookFormRef.value?.validate()
  const v = bookForm.value
  if (!v.roomId || !v.bookingDate || !v.startTime || !v.endTime) {
    console.error('form data incomplete:', v)
    return
  }
  
  // 再次检查是否是过去的日期或时间
  const startStr = `${v.bookingDate} ${v.startTime}`
  const endStr = `${v.bookingDate} ${v.endTime}`
  const startTime = new Date(startStr)
  const now = new Date()
  
  if (startTime < now) {
    message.error(t('hr.meeting.booking.cannotBookPast'))
    return
  }
  
  console.log('submit booking params:', { roomId: v.roomId, title: v.title, startTime: startStr, endTime: endStr })
  
  // 转换为时间戳（毫秒）- 后端期望接收时间戳格式
  const startTimestamp = startTime.getTime()
  const endTimestamp = new Date(endStr).getTime()
  
  if (endTimestamp <= startTimestamp) {
    message.error(t('hr.meeting.booking.endTimeAfterStart'))
    return
  }
  bookSubmitting.value = true
  try {
    const payload = {
      roomId: v.roomId,
      title: v.title.trim(),
      startTime: startTimestamp,  // 发送时间戳
      endTime: endTimestamp,      // 发送时间戳
      remark: v.remark?.trim() || undefined
    }
    console.log('create booking payload:', payload)
    const result = await MeetingBookingApi.create(payload)
    console.log('create booking success:', result)
    message.success(t('hr.meeting.booking.success'))
    bookDialogVisible.value = false
    await loadRoomsAndBookings()
    await getListMine()
  } catch (e: any) {
    console.error('booking failed:', e)
    message.error(e?.message || e?.msg || t('hr.meeting.booking.fail'))
  } finally {
    bookSubmitting.value = false
  }
}

const loadingMine = ref(false)
const listMine = ref<MeetingBookingVO[]>([])
const totalMine = ref(0)
const queryParamsMine = reactive({ pageNo: 1, pageSize: 10 })

const BOOKING_STATUS_OPTIONS = [
  { label: t('hr.meeting.bookingStatus.canceled'), value: 0 },
  { label: t('hr.meeting.bookingStatus.booked'), value: 1 },
  { label: t('hr.meeting.bookingStatus.signedIn'), value: 2 },
  { label: t('hr.meeting.bookingStatus.finished'), value: 3 }
]
const getStatusLabel = (status: number) =>
  BOOKING_STATUS_OPTIONS.find((o) => o.value === status)?.label ?? t('hr.meeting.bookingStatus.unknown')
const getStatusTagType = (status: number): '' | 'success' | 'warning' | 'info' | 'danger' => {
  const m: Record<number, '' | 'success' | 'warning' | 'info' | 'danger'> = {
    0: 'info',
    1: 'success',
    2: 'warning',
    3: 'info'
  }
  return m[status] ?? ''
}

/** 计算展示用状态：过期未更新的「已预约」在前端视为「已结束」 */
function getEffectiveStatus(row: MeetingBookingVO): number {
  if (row.status !== 1) return row.status
  const now = Date.now()
  const endMs = new Date(row.endTime).getTime()
  return endMs <= now ? 3 : 1
}

/** 是否可取消：仅「已预约」且未过结束时间 */
function canCancel(row: MeetingBookingVO): boolean {
  if (row.status !== 1) return false
  return new Date(row.endTime).getTime() > Date.now()
}

/** 是否可签到：已预约且在会议时间内（startTime <= now < endTime） */
function canSignIn(row: MeetingBookingVO): boolean {
  if (row.status !== 1) return false
  const now = Date.now()
  const startMs = new Date(row.startTime).getTime()
  const endMs = new Date(row.endTime).getTime()
  return startMs <= now && now < endMs
}

const getListMine = async () => {
  loadingMine.value = true
  try {
    const data = await MeetingBookingApi.getMyPage(queryParamsMine)
    console.log('【我的预约】API 返回:', data)
    if (data?.list?.length > 0) {
      const first = data.list[0]
      console.log('【我的预约】第一条记录:', first)
      if (!first.startTime || !first.endTime) {
        console.error('⚠️ 警告：预约记录缺少时间字段！', {
          id: first.id,
          startTime: first.startTime,
          endTime: first.endTime,
          完整记录: first
        })
      }
    }
    listMine.value = data?.list ?? []
    totalMine.value = data?.total ?? 0
  } finally {
    loadingMine.value = false
  }
}

const handleCancelMine = async (row: MeetingBookingVO) => {
  if (!canCancel(row)) return
  try {
    await message.delConfirm(t('hr.meeting.mineTab.confirmCancel'))
    await MeetingBookingApi.cancel(row.id!)
    message.success(t('hr.meeting.mineTab.cancelSuccess'))
    await getListMine()
    if (activeTab.value === 'rooms') await loadRoomsAndBookings()
  } catch {}
}

const handleSignInMine = async (row: MeetingBookingVO) => {
  if (!canSignIn(row)) return
  try {
    await MeetingBookingApi.signIn(row.id!)
    message.success(t('hr.meeting.mineTab.signInSuccess'))
    await getListMine()
    if (activeTab.value === 'rooms') await loadRoomsAndBookings()
  } catch (e: any) {
    message.error(e?.message || e?.msg || t('hr.meeting.mineTab.signInFail'))
  }
}

onMounted(() => {
  loadRoomsAndBookings()
})
</script>

<style scoped lang="scss">
.meeting-merged {
  --meeting-teal: var(--el-color-primary);
  --meeting-teal-light: var(--el-color-primary-light-3);
  --meeting-booked: #909399;
  --meeting-pending: #e6a23c;
  --meeting-mine: var(--el-color-primary);
}

.meeting-header {
  padding: 14px 0 16px;
  margin-bottom: 8px;
  .meeting-title {
    font-size: 20px;
    font-weight: 600;
    color: var(--meeting-teal);
  }
}

.date-section {
  background: #f8fafc;
  border-radius: 10px;
  padding: 12px 16px;
  margin-bottom: 16px;
  .date-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 10px;
  }
  .date-nav-btn {
    padding: 4px 8px;
    font-size: 16px;
  }
  .month-year {
    display: flex;
    flex-direction: row;
    align-items: baseline;
    gap: 6px;
    .month {
      font-size: 15px;
      font-weight: 600;
      color: var(--meeting-teal);
    }
    .year {
      font-size: 12px;
      color: #64748b;
    }
  }
  .weekdays {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    text-align: center;
    font-size: 12px;
    color: #64748b;
    margin-bottom: 6px;
  }
  .dates-row {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 4px;
    .date-cell {
      min-height: 28px;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 28px;
      max-width: 28px;
      margin: 0 auto;
      border-radius: 50%;
      font-size: 13px;
      cursor: pointer;
      color: #334155;
      &.weekend {
        color: #94a3b8;
      }
    &.past {
      color: #94a3b8;
      opacity: 0.6;
    }
      &.selected {
        background: var(--meeting-teal);
        color: #fff;
        font-weight: 600;
      }
      &:hover:not(.selected) {
        background: #e2e8f0;
      }
    }
  }
}

.legend {
  display: flex;
  gap: 20px;
  margin-bottom: 16px;
  font-size: 13px;
  color: #64748b;
  .legend-item {
    display: flex;
    align-items: center;
    gap: 6px;
    .box {
      display: inline-block;
      width: 12px;
      height: 12px;
      border-radius: 2px;
      &.available {
        background: #e2e8f0;
      }
      &.booked {
        background: var(--meeting-booked);
      }
      &.pending {
        background: var(--meeting-pending);
      }
      &.mine {
        background: var(--meeting-mine);
      }
    }
  }
}

.meeting-tabs {
  :deep(.el-tabs__header) {
    margin-bottom: 12px;
  }
  :deep(.el-tabs__item.is-active) {
    color: var(--meeting-teal);
  }
  :deep(.el-tabs__ink-bar) {
    background: var(--meeting-teal);
  }
  :deep(.el-tabs__nav-wrap::after) {
    display: none;
  }
}

.room-list {
  min-height: 200px;
}

.room-card {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 16px;
  margin-bottom: 14px;
  .room-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 8px;
    .room-name {
      font-size: 16px;
      font-weight: 600;
      color: #1e293b;
    }
    .room-status {
      flex: 1;
    }
    .book-btn {
      color: var(--meeting-teal);
      font-weight: 500;
    }
  }
  .room-meta {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 13px;
    color: #64748b;
    margin-bottom: 12px;
    .meta-icon {
      font-size: 14px;
    }
  }
  .timeline-wrap {
    .timeline-labels {
      display: flex;
      justify-content: space-between;
      font-size: 11px;
      color: #94a3b8;
      margin-bottom: 4px;
    }
    .timeline-bar {
      height: 28px;
      background: #e2e8f0;
      border-radius: 6px;
      position: relative;
      overflow: visible;
      .timeline-segment {
        position: absolute;
        top: 0;
        height: 100%;
        border-radius: 4px;
        cursor: pointer;
        transition: transform 0.15s ease;
        z-index: 1;
        &:hover {
          transform: scaleY(1.35);
          z-index: 2;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
        }
        .timeline-segment-inner {
          width: 100%;
          height: 100%;
          display: block;
        }
        &.booked {
          background: var(--meeting-booked);
        }
        &.pending {
          background: var(--meeting-pending);
        }
        &.mine {
          background: var(--meeting-mine);
        }
      }
    }
  }
}

.empty-tip {
  text-align: center;
  padding: 40px;
  color: #94a3b8;
}

.my-list-wrap {
  padding-top: 8px;
}

.occupied-slots-info {
  max-height: 120px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
  .slot-item {
    display: flex;
    align-items: center;
    gap: 8px;
    .slot-title {
      font-size: 13px;
      color: #64748b;
    }
  }
}
</style>

<style lang="scss">
.segment-tooltip {
  padding: 8px 12px;
  font-size: 13px;
  line-height: 1.6;
  min-width: 160px;
  .segment-tooltip-title {
    font-weight: 600;
    margin-bottom: 4px;
  }
  .segment-tooltip-time {
    color: #94a3b8;
    font-size: 12px;
  }
  .segment-tooltip-who {
    margin-top: 4px;
    font-size: 12px;
  }
  .segment-tooltip-booker {
    color: #64748b;
    font-size: 12px;
  }
}
</style>
