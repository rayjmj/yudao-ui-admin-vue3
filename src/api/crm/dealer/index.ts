import request from '@/config/axios'

export interface DealerVO {
  id: number
  name: string
  dealerNo: string
  level: number // 1-总代 2-省代 3-市代
  parentId?: number
  regionIds?: string
  contactPerson?: string
  mobile?: string
  licenseNo?: string
  licenseExpireDate?: string
  status: number // 0-正常 1-冻结 2-终止
  remark?: string
  createTime?: Date
}

export const DealerApi = {
  getDealerPage: async (params: any) => {
    return await request.get({ url: `/crm/dealer/page`, params })
  },
  getDealer: async (id: number) => {
    return await request.get({ url: `/crm/dealer/get?id=` + id })
  },
  createDealer: async (data: DealerVO) => {
    return await request.post({ url: `/crm/dealer/create`, data })
  },
  updateDealer: async (data: DealerVO) => {
    return await request.put({ url: `/crm/dealer/update`, data })
  },
  deleteDealer: async (id: number) => {
    return await request.delete({ url: `/crm/dealer/delete?id=` + id })
  },
  getDealerSimpleList: async () => {
    return await request.get({ url: `/crm/dealer/simple-list` })
  },
  exportDealer: async (params) => {
    return await request.download({ url: `/crm/dealer/export-excel`, params })
  }
}
