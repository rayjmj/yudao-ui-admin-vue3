import request from '@/config/axios'

export interface QualityInspectionVO {
  id: number
  inspectionNo: string
  inspectionType: number
  templateId: number
  bizType: string
  bizId: number
  batchId: number
  productId: number
  quantity: number
  sampleQuantity: number
  inspectorId: number
  inspectionDate: Date
  result: number
  remark: string
  items: QualityInspectionItemVO[]
  createTime: Date
}

export interface QualityInspectionItemVO {
  id: number
  templateItemId: number
  actualValue: string
  result: number
  remark: string
}

export const QualityInspectionApi = {
  getPage: async (params: any) => {
    return await request.get({ url: '/erp/quality-inspection/page', params })
  },
  get: async (id: number) => {
    return await request.get({ url: '/erp/quality-inspection/get?id=' + id })
  },
  create: async (data: QualityInspectionVO) => {
    return await request.post({ url: '/erp/quality-inspection/create', data })
  },
  update: async (data: QualityInspectionVO) => {
    return await request.put({ url: '/erp/quality-inspection/update', data })
  },
  delete: async (id: number) => {
    return await request.delete({ url: '/erp/quality-inspection/delete?id=' + id })
  }
}
