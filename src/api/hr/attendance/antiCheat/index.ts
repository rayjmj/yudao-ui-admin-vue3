import request from '@/config/axios'

// 防作弊配置 VO
export interface AttendanceAntiCheatVO {
  id: number
  groupId: number
  requirePhoto: boolean
  detectMockLocation: boolean
  allowPcCheck: boolean
  limitDevice: boolean
  maxDeviceCount: number
}

// 防作弊配置 API
export const AttendanceAntiCheatApi = {
  getAntiCheat: async (groupId: number) => {
    return await request.get({ url: `/attendance/anti-cheat/get`, params: { groupId } })
  },
  updateAntiCheat: async (data: AttendanceAntiCheatVO) => {
    return await request.put({ url: `/attendance/anti-cheat/update`, data })
  }
}
