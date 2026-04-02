import request from '@/config/axios'

export interface QualityTemplateVO {
  id: number
  name: string
  productId: number
  categoryId: number
  inspectionType: number
  status: number
  items: QualityTemplateItemVO[]
  createTime: Date
}

export interface QualityTemplateItemVO {
  id: number
  itemName: string
  standard: string
  method: string
  isRequired: boolean
  sort: number
}

export const QualityTemplateApi = {
  getPage: async (params: any) => {
    return await request.get({ url: '/erp/quality-template/page', params })
  },
  get: async (id: number) => {
    return await request.get({ url: '/erp/quality-template/get?id=' + id })
  },
  create: async (data: QualityTemplateVO) => {
    return await request.post({ url: '/erp/quality-template/create', data })
  },
  update: async (data: QualityTemplateVO) => {
    return await request.put({ url: '/erp/quality-template/update', data })
  },
  delete: async (id: number) => {
    return await request.delete({ url: '/erp/quality-template/delete?id=' + id })
  }
}
