import request from '@/config/axios'

export interface UdiTraceVO {
  id: number
  productId: number
  udiCode: string
  batchNo: string
  serialNo: string
  manufactureDate: string
  expiryDate: string
  supplierId: number
  dealerId: number
  customerId: number
  saleOrderId: number
  stockOutId: number
  traceStatus: number
  createTime: Date
}

export const UdiTraceApi = {
  getPage: async (params: any) => {
    return await request.get({ url: '/crm/compliance/udi-trace/page', params })
  },
  get: async (id: number) => {
    return await request.get({ url: '/crm/compliance/udi-trace/get?id=' + id })
  },
  create: async (data: UdiTraceVO) => {
    return await request.post({ url: '/crm/compliance/udi-trace/create', data })
  },
  update: async (data: UdiTraceVO) => {
    return await request.put({ url: '/crm/compliance/udi-trace/update', data })
  },
  delete: async (id: number) => {
    return await request.delete({ url: '/crm/compliance/udi-trace/delete?id=' + id })
  }
}
