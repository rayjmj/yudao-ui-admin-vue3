import request from '@/config/axios'

// 班次 VO
export interface AttendanceShiftVO {
  id: number
  groupId: number
  name: string
  checkInTime: string
  checkInStart: string
  checkInEnd: string
  checkOutTime: string
  checkOutStart: string
  checkOutEnd: string
  lateMinutes: number
  earlyMinutes: number
  flexibleMinutes: number
  workHours: number
}

// 班次 API
export const AttendanceShiftApi = {
  getShiftList: async (groupId: number) => {
    return await request.get({ url: `/attendance/shift/list`, params: { groupId } })
  },
  createShift: async (data: AttendanceShiftVO) => {
    return await request.post({ url: `/attendance/shift/create`, data })
  },
  updateShift: async (data: AttendanceShiftVO) => {
    return await request.put({ url: `/attendance/shift/update`, data })
  },
  deleteShift: async (id: number) => {
    return await request.delete({ url: `/attendance/shift/delete?id=` + id })
  }
}
