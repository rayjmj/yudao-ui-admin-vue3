import request from '@/config/axios'

export interface TalentPoolVO {
  id?: number
  name: string
  parentId: number
  sort: number
  description?: string
  resumeCount?: number
  children?: TalentPoolVO[]
  createTime?: Date
}

export const TalentPoolApi = {
  getTree: async () => {
    return await request.get({ url: '/system/hr-talent-pool/tree' })
  },
  getList: async () => {
    return await request.get({ url: '/system/hr-talent-pool/list' })
  },
  create: async (data: TalentPoolVO) => {
    return await request.post({ url: '/system/hr-talent-pool/create', data })
  },
  update: async (data: TalentPoolVO) => {
    return await request.put({ url: '/system/hr-talent-pool/update', data })
  },
  delete: async (id: number) => {
    return await request.delete({ url: '/system/hr-talent-pool/delete', params: { id } })
  }
}
