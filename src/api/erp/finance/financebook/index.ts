import request from '@/config/axios'

export interface FinanceBookVO {
  id: number
  name: string
  description: string
  status: number
  createTime: string
}

export const FinanceBookApi = {
  getFinanceBookPage: async (params: any) => {
    return await request.get({ url: `/erp/finance-book/page`, params })
  },
  getFinanceBookSimpleList: async () => {
    return await request.get({ url: `/erp/finance-book/simple-list` })
  },
  getFinanceBook: async (id: number) => {
    return await request.get({ url: `/erp/finance-book/get?id=` + id })
  },
  createFinanceBook: async (data: FinanceBookVO) => {
    return await request.post({ url: `/erp/finance-book/create`, data })
  },
  updateFinanceBook: async (data: FinanceBookVO) => {
    return await request.put({ url: `/erp/finance-book/update`, data })
  },
  deleteFinanceBook: async (id: number) => {
    return await request.delete({ url: `/erp/finance-book/delete?id=` + id })
  }
}
