import request from '@/config/axios'

export interface DealerProjectFilingVO {
  id: number
  dealerId: number
  dealerName?: string
  customerId: number
  customerName?: string
  productId: number
  productName?: string
  filingNo: string
  status: number // 0-待审 1-已通过 2-已驳回 3-已过期
  protectEndDate?: string
  auditStatus?: number
  processInstanceId?: string
  remark?: string
  createTime?: Date
}

export const DealerProjectFilingApi = {
  getPage: async (params: any) => {
    return await request.get({ url: `/crm/dealer-filing/page`, params })
  },
  get: async (id: number) => {
    return await request.get({ url: `/crm/dealer-filing/get?id=` + id })
  },
  create: async (data: DealerProjectFilingVO) => {
    return await request.post({ url: `/crm/dealer-filing/create`, data })
  },
  update: async (data: DealerProjectFilingVO) => {
    return await request.put({ url: `/crm/dealer-filing/update`, data })
  },
  delete: async (id: number) => {
    return await request.delete({ url: `/crm/dealer-filing/delete?id=` + id })
  },
  export: async (params) => {
    return await request.download({ url: `/crm/dealer-filing/export-excel`, params })
  },
  submit: async (id: number) => {
    return await request.put({ url: '/crm/dealer-project-filing/submit', params: { id } })
  }
}
