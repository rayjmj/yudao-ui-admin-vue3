import request from '@/config/axios'

export interface ProductPriceVO {
  id: number
  productId: number
  priceType: number
  price: number
  floorPrice: number
  status: number
  remark: string
  createTime: Date
}

export const ProductPriceApi = {
  getPage: async (params: any) => {
    return await request.get({ url: '/erp/product-price/page', params })
  },
  get: async (id: number) => {
    return await request.get({ url: '/erp/product-price/get?id=' + id })
  },
  create: async (data: ProductPriceVO) => {
    return await request.post({ url: '/erp/product-price/create', data })
  },
  update: async (data: ProductPriceVO) => {
    return await request.put({ url: '/erp/product-price/update', data })
  },
  delete: async (id: number) => {
    return await request.delete({ url: '/erp/product-price/delete?id=' + id })
  }
}
