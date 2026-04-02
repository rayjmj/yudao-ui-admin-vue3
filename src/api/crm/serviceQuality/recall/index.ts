import request from '@/config/axios'

export interface ProductRecallVO {
  id: number
  recallNo: string
  productId: number
  batchNo: string
  reason: string
  adverseEventId: number
  affectedDealerIds: string
  affectedCustomerIds: string
  notifyStatus: number
  recallCount: number
  returnedCount: number
  returnRate: number
  status: number
  createTime: Date
}

export const ProductRecallApi = {
  getPage: async (params: any) => {
    return await request.get({ url: '/crm/product-recall/page', params })
  },
  get: async (id: number) => {
    return await request.get({ url: '/crm/product-recall/get?id=' + id })
  },
  create: async (data: ProductRecallVO) => {
    return await request.post({ url: '/crm/product-recall/create', data })
  },
  update: async (data: ProductRecallVO) => {
    return await request.put({ url: '/crm/product-recall/update', data })
  },
  delete: async (id: number) => {
    return await request.delete({ url: '/crm/product-recall/delete?id=' + id })
  }
}
