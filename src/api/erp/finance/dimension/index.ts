import request from '@/config/axios'

export interface AccountingDimensionVO {
  id: number
  name: string
  code: string
  status: number
  createTime: string
}

export interface AccountingDimensionValueVO {
  id: number
  dimensionId: number
  value: string
  code: string
  status: number
  createTime: string
}

export const AccountingDimensionApi = {
  getDimensionPage: async (params: any) => {
    return await request.get({ url: `/erp/accounting-dimension/page`, params })
  },
  getDimensionSimpleList: async () => {
    return await request.get({ url: `/erp/accounting-dimension/simple-list` })
  },
  getDimension: async (id: number) => {
    return await request.get({ url: `/erp/accounting-dimension/get?id=` + id })
  },
  createDimension: async (data: AccountingDimensionVO) => {
    return await request.post({ url: `/erp/accounting-dimension/create`, data })
  },
  updateDimension: async (data: AccountingDimensionVO) => {
    return await request.put({ url: `/erp/accounting-dimension/update`, data })
  },
  deleteDimension: async (id: number) => {
    return await request.delete({ url: `/erp/accounting-dimension/delete?id=` + id })
  },
  // 维度值
  getDimensionValuePage: async (params: any) => {
    return await request.get({ url: `/erp/accounting-dimension/value/page`, params })
  },
  getDimensionValueList: async (dimensionId: number) => {
    return await request.get({ url: `/erp/accounting-dimension/value/list?dimensionId=` + dimensionId })
  },
  createDimensionValue: async (data: AccountingDimensionValueVO) => {
    return await request.post({ url: `/erp/accounting-dimension/value/create`, data })
  },
  updateDimensionValue: async (data: AccountingDimensionValueVO) => {
    return await request.put({ url: `/erp/accounting-dimension/value/update`, data })
  },
  deleteDimensionValue: async (id: number) => {
    return await request.delete({ url: `/erp/accounting-dimension/value/delete?id=` + id })
  }
}
