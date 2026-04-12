import request from '@/config/axios'

// 考勤机 VO
export interface AttendanceMachineVO {
  id: number
  name: string
  serialNumber: string
  deviceSecret: string
  deviceType: number // 1=指纹机 2=人脸识别机 3=刷卡机 4=混合型
  brand: string // zkteco/hikvision/dahua/dingtalk/generic
  syncProtocol: string // adms/pull_sdk/isapi/webhook/api_push
  deviceAddress: string
  devicePort: number
  commPassword: string
  groupId: number
  location: string
  ipAddress: string
  latitude: number
  longitude: number
  status: number // 0=在线 1=离线 2=故障
  lastHeartbeatTime: string
  lastSyncTime: string
  lastSyncResult: string
  userMappingType: string // user_id/work_no
  firmwareVersion: string
  remark: string
  createTime: string
}

// 考勤机 API
export const AttendanceMachineApi = {
  // 分页查询
  getMachinePage: async (params: any) => {
    return await request.get({ url: `/attendance/machine/page`, params })
  },
  // 详情
  getMachine: async (id: number) => {
    return await request.get({ url: `/attendance/machine/get?id=` + id })
  },
  // 创建
  createMachine: async (data: AttendanceMachineVO) => {
    return await request.post({ url: `/attendance/machine/create`, data })
  },
  // 更新
  updateMachine: async (data: AttendanceMachineVO) => {
    return await request.put({ url: `/attendance/machine/update`, data })
  },
  // 删除
  deleteMachine: async (id: number) => {
    return await request.delete({ url: `/attendance/machine/delete?id=` + id })
  }
}
