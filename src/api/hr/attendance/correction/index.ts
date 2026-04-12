import request from '@/config/axios'

// 补卡申请 VO
export interface AttendanceCorrectionVO {
  id: number
  userId: number
  attendanceDate: string
  type: number // 1=上班补卡 2=下班补卡
  correctionTime: string
  reason: string
  status: number // 0=审批中 1=已通过 2=已拒绝 3=已撤销
  processInstanceId: string
  createTime: string
  userName?: string
}

// 补卡申请 API
export const AttendanceCorrectionApi = {
  // 管理端分页（全部补卡，需后端实现且具备数据权限）
  getCorrectionPage: async (params: any) => {
    return await request.get({ url: `/attendance/correction/page`, params })
  },
  // 我的补卡申请分页（与 App 同接口，当前登录用户）
  getMyCorrectionPage: async (params: { pageNo?: number; pageSize?: number }) => {
    return await request.get({ url: `/attendance/correction/my-page`, params })
  },
  // 创建
  createCorrection: async (data: AttendanceCorrectionVO) => {
    return await request.post({ url: `/attendance/correction/create`, data })
  }
}
