import request from '@/config/axios'

export interface ChartOfAccountVO {
  id: number
  accountCode: string
  accountName: string
  rootType: number
  accountType: string
  parentId: number
  isGroup: boolean
  balanceDirection: number
  sort: number
  status: number
  remark: string
  createTime: string
  children?: ChartOfAccountVO[]
}

export const ChartOfAccountApi = {
  getChartOfAccountPage: async (params: any) => {
    return await request.get({ url: `/erp/chart-of-account/page`, params })
  },
  getChartOfAccountList: async (params: any) => {
    return await request.get({ url: `/erp/chart-of-account/list`, params })
  },
  getChartOfAccountTree: async () => {
    return await request.get({ url: `/erp/chart-of-account/tree` })
  },
  getChartOfAccountSimpleList: async () => {
    return await request.get({ url: `/erp/chart-of-account/simple-list` })
  },
  getChartOfAccount: async (id: number) => {
    return await request.get({ url: `/erp/chart-of-account/get?id=` + id })
  },
  createChartOfAccount: async (data: ChartOfAccountVO) => {
    return await request.post({ url: `/erp/chart-of-account/create`, data })
  },
  updateChartOfAccount: async (data: ChartOfAccountVO) => {
    return await request.put({ url: `/erp/chart-of-account/update`, data })
  },
  deleteChartOfAccount: async (id: number) => {
    return await request.delete({ url: `/erp/chart-of-account/delete?id=` + id })
  }
}
