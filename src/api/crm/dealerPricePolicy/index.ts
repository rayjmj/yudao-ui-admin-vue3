import request from '@/config/axios'

export interface DealerPricePolicyVO {
  id: number
  dealerId: number
  dealerName?: string
  productId: number
  productName?: string
  dealerPrice: number
  rebatePercent?: number
  effectiveDate?: string
  expiryDate?: string
  createTime?: Date
}

export const DealerPricePolicyApi = {
  getPage: async (params: any) => {
    return await request.get({ url: `/crm/dealer-price-policy/page`, params })
  },
  get: async (id: number) => {
    return await request.get({ url: `/crm/dealer-price-policy/get?id=` + id })
  },
  create: async (data: DealerPricePolicyVO) => {
    return await request.post({ url: `/crm/dealer-price-policy/create`, data })
  },
  update: async (data: DealerPricePolicyVO) => {
    return await request.put({ url: `/crm/dealer-price-policy/update`, data })
  },
  delete: async (id: number) => {
    return await request.delete({ url: `/crm/dealer-price-policy/delete?id=` + id })
  },
  getListByDealer: async (dealerId: number) => {
    return await request.get({ url: `/crm/dealer-price-policy/list-by-dealer`, params: { dealerId } })
  },
  export: async (params) => {
    return await request.download({ url: `/crm/dealer-price-policy/export-excel`, params })
  }
}
