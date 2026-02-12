import request from '@/config/axios'

export interface MeetingRoomVO {
  id?: number
  name: string
  location?: string
  capacity?: number
  equipment?: string
  needApproval?: boolean
  status: number
  sort?: number
  remark?: string
  createTime?: string
}

export const MeetingRoomApi = {
  getPage: async (params: any) => {
    return await request.get({ url: '/meeting-room/page', params })
  },
  /** 精简列表（不分页，用于下拉/预订页），后端可提供 /meeting-room/list */
  getList: async () => {
    return await request.get({ url: '/meeting-room/list' })
  },
  /** @deprecated 请用 getList，保留兼容 simple-list */
  getSimpleList: async () => {
    return await request.get({ url: '/meeting-room/simple-list' })
  },
  get: async (id: number) => {
    return await request.get({ url: '/meeting-room/get?id=' + id })
  },
  create: async (data: MeetingRoomVO) => {
    return await request.post({ url: '/meeting-room/create', data })
  },
  update: async (data: MeetingRoomVO) => {
    return await request.put({ url: '/meeting-room/update', data })
  },
  delete: async (id: number) => {
    return await request.delete({ url: '/meeting-room/delete?id=' + id })
  }
}
