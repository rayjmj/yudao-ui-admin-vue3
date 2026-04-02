import request from '@/config/axios'

export interface QualityComplaintVO {
  id: number
  complaintNo: string
  sourceType: number
  sourceId: number
  productId: number
  batchNo: string
  complaintType: number
  description: string
  fileUrls: string
  handleResult: number
  erpReturnId: number
  erpPaymentId: number
  status: number
  createTime: Date
}

export const QualityComplaintApi = {
  getPage: async (params: any) => {
    return await request.get({ url: '/crm/quality-complaint/page', params })
  },
  get: async (id: number) => {
    return await request.get({ url: '/crm/quality-complaint/get?id=' + id })
  },
  create: async (data: QualityComplaintVO) => {
    return await request.post({ url: '/crm/quality-complaint/create', data })
  },
  update: async (data: QualityComplaintVO) => {
    return await request.put({ url: '/crm/quality-complaint/update', data })
  },
  delete: async (id: number) => {
    return await request.delete({ url: '/crm/quality-complaint/delete?id=' + id })
  }
}
