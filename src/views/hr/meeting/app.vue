<template>
  <div class="meeting-app-page">
    <!-- App端导航栏 -->
    <div class="app-navbar">
      <div class="navbar-left" @click="handleBack">
        <Icon icon="ep:arrow-left" class="back-icon" />
      </div>
      <div class="navbar-center">会议室</div>
      <div class="navbar-right"></div>
    </div>

    <!-- 页面内容 -->
    <div class="app-content">
      <!-- 日期选择区域 -->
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
            <span class="month">{{ selectedMonth }}月</span>
            <span class="year">{{ selectedYear }}年</span>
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

      <!-- Tab切换 -->
      <div class="app-tabs">
        <div 
          class="tab-item" 
          :class="{ active: activeTab === 'rooms' }"
          @click="activeTab = 'rooms'"
        >
          会议室
        </div>
        <div 
          class="tab-item" 
          :class="{ active: activeTab === 'mine' }"
          @click="activeTab = 'mine'"
        >
          我的预约
        </div>
      </div>

      <!-- 会议室列表 -->
      <div v-if="activeTab === 'rooms'" v-loading="loadingRooms" class="room-list">
        <!-- 状态图例 -->
        <div class="legend">
          <span class="legend-item"><i class="box available"></i> 可预约</span>
          <span class="legend-item"><i class="box booked"></i> 已预定</span>
          <span class="legend-item"><i class="box pending"></i> 审核中</span>
          <span class="legend-item"><i class="box mine"></i> 我的预定</span>
        </div>

        <div v-for="room in roomList" :key="room.id" class="room-card">
          <div class="room-header">
            <div class="room-info">
              <span class="room-name">{{ room.name }}</span>
              <span class="room-capacity">
                <Icon icon="ep:user" class="capacity-icon" />
                {{ room.capacity ?? 0 }}人
              </span>
            </div>
            <el-button 
              v-if="!isSelectedDatePast" 
              type="primary" 
              size="small"
              class="book-btn" 
              @click="openBookDialog(room)"
            >
              立即预定
            </el-button>
          </div>
          
          <!-- 时间轴 -->
          <div class="timeline-wrap">
            <div class="timeline-labels">
              <span>8:00</span>
              <span>13:00</span>
              <span>18:00</span>
              <span>23:00</span>
            </div>
            <div class="timeline-bar">
              <div
                v-for="seg in getRoomSegments(room.id)"
                :key="seg.id"
                class="timeline-segment"
                :class="seg.type"
                :style="{ left: seg.left + '%', width: Math.max(seg.width, 2) + '%' }"
                @click="showSegmentDetail(seg)"
              >
                <div class="segment-inner"></div>
              </div>
            </div>
          </div>
        </div>
        
        <div v-if="roomList.length === 0 && !loadingRooms" class="empty-tip">暂无会议室</div>
      </div>

      <!-- 我的预约列表 -->
      <div v-else v-loading="loadingMine" class="my-bookings">
        <div v-for="item in listMine" :key="item.id" class="booking-card">
          <div class="booking-header">
            <span class="booking-title">{{ item.title || '会议' }}</span>
            <el-tag :type="getStatusTagType(item.status)" size="small">
              {{ getStatusLabel(item.status) }}
            </el-tag>
          </div>
          <div class="booking-info">
            <div class="info-row">
              <Icon icon="ep:location" class="info-icon" />
              <span>{{ item.roomName }}</span>
            </div>
            <div class="info-row">
              <Icon icon="ep:clock" class="info-icon" />
              <span>{{ formatDateTime(item.startTime) }}</span>
            </div>
            <div class="info-row">
              <Icon icon="ep:clock" class="info-icon" />
              <span>{{ formatDateTime(item.endTime) }}</span>
            </div>
          </div>
          <div v-if="item.status === 1" class="booking-actions">
            <el-button 
              type="danger" 
              size="small"
              plain
              @click="handleCancelMine(item)"
            >
              取消预约
            </el-button>
          </div>
        </div>
        
        <div v-if="listMine.length === 0 && !loadingMine" class="empty-tip">暂无预约记录</div>
        
        <!-- 分页 -->
        <div v-if="totalMine > 0" class="app-pagination">
          <el-button 
            :disabled="queryParamsMine.pageNo === 1"
            size="small"
            @click="handlePageChange(queryParamsMine.pageNo - 1)"
          >
            上一页
          </el-button>
          <span class="page-info">{{ queryParamsMine.pageNo }} / {{ totalPages }}</span>
          <el-button 
            :disabled="queryParamsMine.pageNo >= totalPages"
            size="small"
            @click="handlePageChange(queryParamsMine.pageNo + 1)"
          >
            下一页
          </el-button>
        </div>
      </div>
    </div>

    <!-- 预订弹窗 -->
    <el-dialog 
      v-model="bookDialogVisible" 
      title="立即预定" 
      :width="'90%'"
      class="app-dialog"
    >
      <el-form ref="bookFormRef" :model="bookForm" :rules="bookRules" label-width="80px">
        <el-form-item label="会议室">
          <span>{{ bookForm.roomName }}</span>
        </el-form-item>
        <el-form-item label="日期">
          <span>{{ bookForm.bookingDate }}</span>
        </el-form-item>
        
        <!-- 已占用时间段提示 -->
        <el-form-item v-if="occupiedSlots.length > 0" label="已占用">
          <div class="occupied-slots">
            <el-tag 
              v-for="(slot, idx) in occupiedSlots" 
              :key="idx" 
              type="warning" 
              size="small"
              class="slot-tag"
            >
              {{ formatTimeOnly(slot.startTime) }} - {{ formatTimeOnly(slot.endTime) }}
            </el-tag>
          </div>
        </el-form-item>
        <el-form-item v-else label="可预订">
          <span style="color: #67c23a; font-size: 13px;">✓ 全天可预订</span>
        </el-form-item>
        
        <el-form-item label="会议主题" prop="title">
          <el-input v-model="bookForm.title" placeholder="请输入会议主题" maxlength="128" />
        </el-form-item>
        <el-form-item label="开始时间" prop="startTime">
          <el-time-picker
            v-model="bookForm.startTime"
            value-format="HH:mm:ss"
            format="HH:mm"
            placeholder="开始时间"
            class="w-full"
          />
        </el-form-item>
        <el-form-item label="结束时间" prop="endTime">
          <el-time-picker
            v-model="bookForm.endTime"
            value-format="HH:mm:ss"
            format="HH:mm"
            placeholder="结束时间"
            class="w-full"
          />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="bookForm.remark" type="textarea" placeholder="选填" :rows="3" />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="bookDialogVisible = false">取消</el-button>
          <el-button type="primary" :loading="bookSubmitting" @click="submitBook">确定</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 时间段详情弹窗 -->
    <el-dialog 
      v-model="segmentDialogVisible" 
      title="预约详情" 
      :width="'90%'"
      class="app-dialog"
    >
      <div v-if="selectedSegment" class="segment-detail">
        <div class="detail-row">
          <span class="detail-label">会议主题：</span>
          <span>{{ selectedSegment.title || '会议' }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">时间：</span>
          <span>{{ selectedSegment.timeText }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">状态：</span>
          <span>{{ selectedSegment.typeLabel }}</span>
        </div>
        <div v-if="selectedSegment.bookerName" class="detail-row">
          <span class="detail-label">预订人：</span>
          <span>{{ selectedSegment.bookerName }}</span>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { DICT_TYPE } from '@/utils/dict'
import { useUserStore } from '@/store/modules/user'
import { MeetingRoomApi } from '@/api/hr/meetingRoom'
import {
  MeetingBookingApi,
  type MeetingBookingVO,
  type MeetingBookingByRoomVO
} from '@/api/hr/meetingBooking'

defineOptions({ name: 'HrMeetingApp' })

const message = useMessage()
const router = useRouter()
const userStore = useUserStore()
const currentUserId = computed(() => userStore.getUser?.id ?? 0)

const weekdays = ['日', '一', '二', '三', '四', '五', '六']

// 返回上一页
const handleBack = () => {
  router.back()
}

// 日期相关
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

const isSelectedDatePast = computed(() => {
  const selected = parseSelectedDate(selectedDate.value)
  const today = new Date()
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

function isDatePast(dateStr: string): boolean {
  const date = parseSelectedDate(dateStr)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  date.setHours(0, 0, 0, 0)
  return date < today
}

// Tab切换
const activeTab = ref<'rooms' | 'mine'>('rooms')

// 会议室列表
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
  const typeLabels: Record<string, string> = { mine: '我的预定', pending: '审核中', booked: '已预定' }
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
    const list = res?.list ?? []
    roomList.value = list.filter((r: any) => r.status === 0)
    const dateStr = selectedDate.value
    const map: Record<number, MeetingBookingByRoomVO[]> = {}
    await Promise.all(
      roomList.value.map(async (r: any) => {
        try {
          const raw = await MeetingBookingApi.listByRoom({ roomId: r.id, date: dateStr })
          let list: any[] = []
          if (Array.isArray(raw)) {
            list = raw
          } else if (Array.isArray(raw?.data)) {
            list = raw.data
          } else if (Array.isArray(raw?.list)) {
            list = raw.list
          }
          map[r.id] = list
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

// 预订弹窗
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
  title: [{ required: true, message: '请输入会议主题', trigger: 'blur' }],
  startTime: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
  endTime: [{ required: true, message: '请选择结束时间', trigger: 'change' }]
}

const occupiedSlots = computed(() => {
  if (!bookForm.value.roomId) return []
  const list = bookingsByRoom.value[bookForm.value.roomId] ?? []
  return list.filter(b => b.status !== 0).map(b => ({
    startTime: b.startTime,
    endTime: b.endTime,
    title: b.title || '会议'
  }))
})

function formatTimeOnly(dateTimeStr: string): string {
  if (!dateTimeStr) return ''
  const d = new Date(dateTimeStr)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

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
    return
  }
  
  const startStr = `${v.bookingDate} ${v.startTime}`
  const endStr = `${v.bookingDate} ${v.endTime}`
  const startTime = new Date(startStr)
  const now = new Date()
  
  if (startTime < now) {
    message.error('不能预约过去的时间')
    return
  }
  
  const startTimestamp = startTime.getTime()
  const endTimestamp = new Date(endStr).getTime()
  
  if (endTimestamp <= startTimestamp) {
    message.error('结束时间须晚于开始时间')
    return
  }
  
  bookSubmitting.value = true
  try {
    const payload = {
      roomId: v.roomId,
      title: v.title.trim(),
      startTime: startTimestamp,
      endTime: endTimestamp,
      remark: v.remark?.trim() || undefined
    }
    await MeetingBookingApi.create(payload)
    message.success('预订成功')
    bookDialogVisible.value = false
    await loadRoomsAndBookings()
    await getListMine()
  } catch (e: any) {
    message.error(e?.message || e?.msg || '预订失败')
  } finally {
    bookSubmitting.value = false
  }
}

// 我的预约
const loadingMine = ref(false)
const listMine = ref<MeetingBookingVO[]>([])
const totalMine = ref(0)
const queryParamsMine = reactive({ pageNo: 1, pageSize: 10 })

const totalPages = computed(() => Math.ceil(totalMine.value / queryParamsMine.pageSize))

const BOOKING_STATUS_OPTIONS = [
  { label: '已取消', value: 0 },
  { label: '已预约', value: 1 },
  { label: '已签到', value: 2 },
  { label: '已结束', value: 3 }
]

const getStatusLabel = (status: number) =>
  BOOKING_STATUS_OPTIONS.find((o) => o.value === status)?.label ?? '未知'

const getStatusTagType = (status: number): '' | 'success' | 'warning' | 'info' | 'danger' => {
  const m: Record<number, '' | 'success' | 'warning' | 'info' | 'danger'> = {
    0: 'info',
    1: 'success',
    2: 'warning',
    3: 'info'
  }
  return m[status] ?? ''
}

const getListMine = async () => {
  loadingMine.value = true
  try {
    const data = await MeetingBookingApi.getMyPage(queryParamsMine)
    listMine.value = data?.list ?? []
    totalMine.value = data?.total ?? 0
  } finally {
    loadingMine.value = false
  }
}

const handlePageChange = (page: number) => {
  queryParamsMine.pageNo = page
  getListMine()
}

const handleCancelMine = async (row: MeetingBookingVO) => {
  if (row.status !== 1) return
  try {
    await message.delConfirm('确定取消该预约吗？')
    await MeetingBookingApi.cancel(row.id!)
    message.success('已取消')
    await getListMine()
    if (activeTab.value === 'rooms') await loadRoomsAndBookings()
  } catch {}
}

function formatDateTime(dateTime: string | number | Date): string {
  if (!dateTime) return ''
  const d = new Date(dateTime)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hours = String(d.getHours()).padStart(2, '0')
  const minutes = String(d.getMinutes()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}`
}

// 时间段详情
const segmentDialogVisible = ref(false)
const selectedSegment = ref<any>(null)

function showSegmentDetail(segment: any) {
  selectedSegment.value = segment
  segmentDialogVisible.value = true
}

onMounted(() => {
  loadRoomsAndBookings()
})
</script>

<style scoped lang="scss">
.meeting-app-page {
  min-height: 100vh;
  background: #f5f7fa;
  display: flex;
  flex-direction: column;
}

/* App导航栏 */
.app-navbar {
  position: sticky;
  top: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 44px;
  padding: 0 16px;
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
  
  .navbar-left {
    width: 44px;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    cursor: pointer;
    
    .back-icon {
      font-size: 20px;
      color: #409eff;
    }
  }
  
  .navbar-center {
    flex: 1;
    text-align: center;
    font-size: 17px;
    font-weight: 600;
    color: #303133;
  }
  
  .navbar-right {
    width: 44px;
  }
}

/* 页面内容 */
.app-content {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
}

/* 日期选择区域 */
.date-section {
  background: #fff;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 12px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  
  .date-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;
  }
  
  .date-nav-btn {
    padding: 8px;
    font-size: 18px;
  }
  
  .month-year {
    display: flex;
    align-items: baseline;
    gap: 8px;
    
    .month {
      font-size: 20px;
      font-weight: 600;
      color: #409eff;
    }
    
    .year {
      font-size: 14px;
      color: #909399;
    }
  }
  
  .weekdays {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    text-align: center;
    font-size: 13px;
    color: #909399;
    margin-bottom: 10px;
  }
  
  .dates-row {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 8px;
    
    .date-cell {
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      font-size: 15px;
      cursor: pointer;
      color: #303133;
      transition: all 0.3s;
      
      &.weekend {
        color: #c0c4cc;
      }
      
      &.past {
        color: #c0c4cc;
        opacity: 0.6;
      }
      
      &.selected {
        background: #409eff;
        color: #fff;
        font-weight: 600;
      }
      
      &:active:not(.selected) {
        background: #ecf5ff;
      }
    }
  }
}

/* Tab切换 */
.app-tabs {
  display: flex;
  background: #fff;
  border-radius: 12px;
  margin-bottom: 12px;
  overflow: hidden;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  
  .tab-item {
    flex: 1;
    height: 44px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 15px;
    color: #606266;
    cursor: pointer;
    transition: all 0.3s;
    position: relative;
    
    &.active {
      color: #409eff;
      font-weight: 600;
      
      &::after {
        content: '';
        position: absolute;
        bottom: 0;
        left: 20%;
        right: 20%;
        height: 3px;
        background: #409eff;
        border-radius: 3px 3px 0 0;
      }
    }
  }
}

/* 状态图例 */
.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 12px;
  padding: 12px;
  background: #f5f7fa;
  border-radius: 8px;
  font-size: 12px;
  
  .legend-item {
    display: flex;
    align-items: center;
    gap: 6px;
    color: #606266;
    
    .box {
      width: 14px;
      height: 14px;
      border-radius: 3px;
      
      &.available {
        background: #e2e8f0;
      }
      
      &.booked {
        background: #909399;
      }
      
      &.pending {
        background: #e6a23c;
      }
      
      &.mine {
        background: #409eff;
      }
    }
  }
}

/* 会议室列表 */
.room-list {
  min-height: 300px;
}

.room-card {
  background: #fff;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 12px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  
  .room-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;
  }
  
  .room-info {
    flex: 1;
    
    .room-name {
      display: block;
      font-size: 16px;
      font-weight: 600;
      color: #303133;
      margin-bottom: 6px;
    }
    
    .room-capacity {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 13px;
      color: #909399;
      
      .capacity-icon {
        font-size: 14px;
      }
    }
  }
  
  .book-btn {
    flex-shrink: 0;
  }
  
  .timeline-wrap {
    .timeline-labels {
      display: flex;
      justify-content: space-between;
      font-size: 11px;
      color: #c0c4cc;
      margin-bottom: 6px;
    }
    
    .timeline-bar {
      height: 32px;
      background: #e2e8f0;
      border-radius: 8px;
      position: relative;
      overflow: visible;
      
      .timeline-segment {
        position: absolute;
        top: 0;
        height: 100%;
        border-radius: 6px;
        cursor: pointer;
        transition: all 0.2s;
        
        &:active {
          transform: scaleY(1.2);
        }
        
        .segment-inner {
          width: 100%;
          height: 100%;
        }
        
        &.booked {
          background: #909399;
        }
        
        &.pending {
          background: #e6a23c;
        }
        
        &.mine {
          background: #409eff;
        }
      }
    }
  }
}

/* 我的预约 */
.my-bookings {
  min-height: 300px;
}

.booking-card {
  background: #fff;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 12px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  
  .booking-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;
    
    .booking-title {
      font-size: 16px;
      font-weight: 600;
      color: #303133;
    }
  }
  
  .booking-info {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-bottom: 12px;
    
    .info-row {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      color: #606266;
      
      .info-icon {
        font-size: 14px;
        color: #909399;
      }
    }
  }
  
  .booking-actions {
    display: flex;
    justify-content: flex-end;
  }
}

/* 分页 */
.app-pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 16px 0;
  
  .page-info {
    font-size: 14px;
    color: #606266;
  }
}

/* 空状态 */
.empty-tip {
  text-align: center;
  padding: 60px 20px;
  color: #c0c4cc;
  font-size: 14px;
}

/* 弹窗适配 */
.app-dialog {
  :deep(.el-dialog) {
    border-radius: 12px;
  }
  
  :deep(.el-dialog__header) {
    padding: 16px;
    border-bottom: 1px solid #e4e7ed;
  }
  
  :deep(.el-dialog__body) {
    padding: 16px;
    max-height: 60vh;
    overflow-y: auto;
  }
  
  :deep(.el-dialog__footer) {
    padding: 12px 16px;
    border-top: 1px solid #e4e7ed;
  }
}

.dialog-footer {
  display: flex;
  gap: 12px;
  
  .el-button {
    flex: 1;
  }
}

/* 已占用时间段 */
.occupied-slots {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  
  .slot-tag {
    margin: 0;
  }
}

/* 时间段详情 */
.segment-detail {
  .detail-row {
    display: flex;
    padding: 12px 0;
    border-bottom: 1px solid #f0f0f0;
    font-size: 14px;
    
    &:last-child {
      border-bottom: none;
    }
    
    .detail-label {
      width: 80px;
      color: #909399;
      flex-shrink: 0;
    }
  }
}

/* 移动端优化 */
@media (max-width: 768px) {
  .app-content {
    padding: 8px;
  }
  
  .date-section,
  .app-tabs,
  .room-card,
  .booking-card {
    border-radius: 8px;
  }
}
</style>
