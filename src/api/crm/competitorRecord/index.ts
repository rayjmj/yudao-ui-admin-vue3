import request from '@/config/axios'

export interface CompetitorRecordVO {
  id: number
  customerId: number
  departmentId: number
  competitorBrand: string
  competitorProduct: string
  eventType: number
  content: string
  recordDate: string
  recorderId: number
  createTime: Date
}

export const CompetitorRecordApi = {
  getPage: async (params: any) => {
    return await request.get({ url: '/crm/competitor-record/page', params })
  },
  get: async (id: number) => {
    return await request.get({ url: '/crm/competitor-record/get?id=' + id })
  },
  create: async (data: CompetitorRecordVO) => {
    return await request.post({ url: '/crm/competitor-record/create', data })
  },
  update: async (data: CompetitorRecordVO) => {
    return await request.put({ url: '/crm/competitor-record/update', data })
  },
  delete: async (id: number) => {
    return await request.delete({ url: '/crm/competitor-record/delete?id=' + id })
  }
}
