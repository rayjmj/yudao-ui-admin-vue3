import request from '@/config/axios'

export interface MeetingBookingVO {
  id?: number
  roomId: number
  roomName?: string
  title: string
  bookerId?: number
  bookerName?: string
  startTime: string
  endTime: string
  repeatType?: number
  repeatEndDate?: string
  status: number
  remark?: string
  createTime?: string
}

/** 按会议室+日期查询的预约项（展示预订状态与时间） */
export interface MeetingBookingByRoomVO {
  id: number
  bookerId?: number
  title: string
  bookerName?: string
  startTime: string
  endTime: string
  status: number
}

export const MeetingBookingApi = {
  getPage: async (params: any) => {
    return await request.get({ url: '/meeting-booking/page', params })
  },
  getMyPage: async (params: any) => {
    return await request.get({ url: '/meeting-booking/my-page', params })
  },
  getMyWeekMeetingCounts: async () => {
    return await request.get<MeetingWeekCountVO>({ url: '/meeting-booking/my-week-meeting-counts' })
  },
  get: async (id: number) => {
    return await request.get({ url: '/meeting-booking/get?id=' + id })
  },
  create: async (data: MeetingBookingVO) => {
    return await request.post({ url: '/meeting-booking/create', data })
  },
  update: async (data: MeetingBookingVO) => {
    return await request.put({ url: '/meeting-booking/update', data })
  },
  cancel: async (id: number) => {
    return await request.put({ url: '/meeting-booking/cancel?id=' + id })
  },
  /** 签到：仅限本人在会议时间内操作 */
  signIn: async (id: number) => {
    return await request.put({ url: '/meeting-booking/sign-in?id=' + id })
  },
  /** 按会议室+日期查询预订列表（用于展示当前会议室预订状态与开始/结束时间） */
  listByRoom: async (params: { roomId: number; date?: string }) => {
    return await request.get({ url: '/meeting-booking/list-by-room', params })
  },
  /** 可选时段：返回该会议室该日已占用时段，用于禁用时间选择或计算可选时段 */
  getAvailableSlots: async (params: { roomId: number; date?: string }) => {
    return await request.get<OccupiedSlotVO[]>({ url: '/meeting-booking/available-slots', params })
  }
}

/** 已占用时段（仅开始/结束时间，用于时间选择禁用） */
export interface OccupiedSlotVO {
  startTime: string
  endTime: string
}

/** 本周会议场次：索引 0=周一 … 6=周日 */
export interface MeetingWeekCountVO {
  counts: number[]
}
