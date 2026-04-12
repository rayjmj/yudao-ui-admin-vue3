import request from '@/config/axios'

export interface TagVO {
  id?: number
  name: string
  color?: string
  sort: number
  createTime?: Date
}

export const ResumeTagApi = {
  getList: async () => {
    return await request.get({ url: '/system/hr-tag/list' })
  },
  create: async (data: TagVO) => {
    return await request.post({ url: '/system/hr-tag/create', data })
  },
  update: async (data: TagVO) => {
    return await request.put({ url: '/system/hr-tag/update', data })
  },
  delete: async (id: number) => {
    return await request.delete({ url: '/system/hr-tag/delete', params: { id } })
  }
}
