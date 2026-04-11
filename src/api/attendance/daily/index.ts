import request from '@/config/axios'

// 每日考勤汇总 VO
export interface AttendanceDailyVO {
  id: number
  userId: number
  groupId: number
  shiftId: number
  /** 后端可能为字符串、时间戳或 LocalDate 序列化数组 [y,m,d] */
  attendanceDate: string | number | number[]
  checkInTime: string | number
  checkInStatus: number
  checkOutTime: string | number
  checkOutStatus: number
  workHours: number
  overtimeHours: number
  outsideCount: number
  result: number // 0=正常 1=异常 2=休息 3=请假 4=出差
  confirmed: boolean
  userName?: string
  deptName?: string
}

// 每日考勤汇总 API
export const AttendanceDailyApi = {
  // 分页查询
  getDailyPage: async (params: any) => {
    return await request.get({ url: `/attendance/daily/page`, params })
  },
  // 月度报表
  getMonthlyReport: async (params: any) => {
    return await request.get({ url: `/attendance/daily/monthly-report`, params })
  },
  // 考勤确认
  confirmDaily: async (data: any) => {
    return await request.put({ url: `/attendance/daily/confirm`, data })
  },
  // 导出月度报表
  exportDaily: async (params: any) => {
    return await request.download({ url: `/attendance/daily/export`, params })
  }
}
