import request from '@/config/axios'

// 打卡地点 VO
export interface AttendanceLocationVO {
  id: number
  groupId: number
  name: string
  address: string
  latitude: number
  longitude: number
  radius: number
}

// 打卡地点 API
export const AttendanceLocationApi = {
  getLocationList: async (groupId: number) => {
    return await request.get({ url: `/attendance/location/list`, params: { groupId } })
  },
  createLocation: async (data: AttendanceLocationVO) => {
    return await request.post({ url: `/attendance/location/create`, data })
  },
  updateLocation: async (data: AttendanceLocationVO) => {
    return await request.put({ url: `/attendance/location/update`, data })
  },
  deleteLocation: async (id: number) => {
    return await request.delete({ url: `/attendance/location/delete?id=` + id })
  }
}
