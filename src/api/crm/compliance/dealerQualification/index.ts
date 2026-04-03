import request from '@/config/axios'

export interface DealerQualificationVO {
  id: number
  dealerId: number
  qualType: number
  qualNo: string
  validFrom: string
  validTo: string
  fileUrl: string
  status: number
  createTime: Date
}

export const DealerQualificationApi = {
  getPage: async (params: any) => {
    return await request.get({ url: '/crm/compliance/dealer-qualification/page', params })
  },
  get: async (id: number) => {
    return await request.get({ url: '/crm/compliance/dealer-qualification/get?id=' + id })
  },
  create: async (data: DealerQualificationVO) => {
    return await request.post({ url: '/crm/compliance/dealer-qualification/create', data })
  },
  update: async (data: DealerQualificationVO) => {
    return await request.put({ url: '/crm/compliance/dealer-qualification/update', data })
  },
  delete: async (id: number) => {
    return await request.delete({ url: '/crm/compliance/dealer-qualification/delete?id=' + id })
  }
}
