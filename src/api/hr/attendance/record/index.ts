import request from '@/config/axios'

// 打卡记录 VO
export interface AttendanceRecordVO {
  id: number
  userId: number
  groupId: number
  shiftId: number
  attendanceDate: string
  type: number // 1=上班 2=下班 3=外出 4=外出返回
  checkTime: string
  status: number // 0=正常 1=迟到 2=早退 3=缺卡 4=补卡 5=外勤
  latitude: number
  longitude: number
  address: string
  locationResult: number
  wifiName: string
  photoUrl: string
  remark: string
  source: number
  userName?: string
  deptName?: string
}

// 打卡记录 API
export const AttendanceRecordApi = {
  // 管理端分页
  getRecordPage: async (params: any) => {
    return await request.get({ url: `/attendance/record/page`, params })
  },
  // 导出
  exportRecord: async (params: any) => {
    return await request.download({ url: `/attendance/record/export`, params })
  }
}
