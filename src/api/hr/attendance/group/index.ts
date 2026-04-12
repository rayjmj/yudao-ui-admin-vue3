import request from '@/config/axios'

// 考勤组 VO
export interface AttendanceGroupVO {
  id: number
  name: string
  type: number // 1=固定班制 2=弹性班制 3=自由打卡
  memberUserIds: number[]
  memberDeptIds: number[]
  leaderUserIds: number[]
  status: number
  remark: string
  createTime: string
}

// 考勤组 API
export const AttendanceGroupApi = {
  // 分页查询
  getGroupPage: async (params: any) => {
    return await request.get({ url: `/attendance/group/page`, params })
  },
  // 精简列表（下拉用）
  getGroupSimpleList: async () => {
    return await request.get({ url: `/attendance/group/simple-list` })
  },
  // 详情
  getGroup: async (id: number) => {
    return await request.get({ url: `/attendance/group/get?id=` + id })
  },
  // 创建
  createGroup: async (data: AttendanceGroupVO) => {
    return await request.post({ url: `/attendance/group/create`, data })
  },
  // 更新
  updateGroup: async (data: AttendanceGroupVO) => {
    return await request.put({ url: `/attendance/group/update`, data })
  },
  // 删除
  deleteGroup: async (id: number) => {
    return await request.delete({ url: `/attendance/group/delete?id=` + id })
  }
}
