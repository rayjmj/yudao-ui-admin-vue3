import request from '@/config/axios'

// 排班 VO
export interface AttendanceScheduleVO {
  id: number
  groupId: number
  userId: number
  scheduleDate: string
  shiftId: number
  userName?: string
}

// 排班 API
export const AttendanceScheduleApi = {
  getScheduleList: async (params: any) => {
    return await request.get({ url: `/attendance/schedule/list`, params })
  },
  batchCreateSchedule: async (data: AttendanceScheduleVO[]) => {
    return await request.post({ url: `/attendance/schedule/batch-create`, data })
  },
  deleteSchedule: async (id: number) => {
    return await request.delete({ url: `/attendance/schedule/delete?id=` + id })
  }
}
