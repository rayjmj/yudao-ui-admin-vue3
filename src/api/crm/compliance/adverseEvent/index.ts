import request from '@/config/axios'

export interface AdverseEventVO {
  id: number
  eventNo: string
  productId: number
  batchNo: string
  sourceType: number
  sourceId: number
  description: string
  severity: number
  processInstanceId: string
  triggerRecall: boolean
  nmpaReportStatus: number
  remark: string
  createTime: Date
}

export const AdverseEventApi = {
  getPage: async (params: any) => {
    return await request.get({ url: '/crm/compliance/adverse-event/page', params })
  },
  get: async (id: number) => {
    return await request.get({ url: '/crm/compliance/adverse-event/get?id=' + id })
  },
  create: async (data: AdverseEventVO) => {
    return await request.post({ url: '/crm/compliance/adverse-event/create', data })
  },
  update: async (data: AdverseEventVO) => {
    return await request.put({ url: '/crm/compliance/adverse-event/update', data })
  },
  delete: async (id: number) => {
    return await request.delete({ url: '/crm/compliance/adverse-event/delete?id=' + id })
  },
  submit: async (id: number) => {
    return await request.put({ url: '/crm/compliance/adverse-event/submit', params: { id } })
  }
}
