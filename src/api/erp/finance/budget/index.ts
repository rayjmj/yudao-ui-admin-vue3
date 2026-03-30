import request from '@/config/axios'

export interface BudgetVO {
  id: number
  name: string
  fiscalYearId: number
  accountId: number
  costCenterId: number
  budgetAmount: number
  usedAmount: number
  status: number
  remark: string
}

export const BudgetApi = {
  getBudgetPage: async (params: any) => {
    return await request.get({ url: `/erp/budget/page`, params })
  },
  getBudget: async (id: number) => {
    return await request.get({ url: `/erp/budget/get?id=` + id })
  },
  createBudget: async (data: BudgetVO) => {
    return await request.post({ url: `/erp/budget/create`, data })
  },
  updateBudget: async (data: BudgetVO) => {
    return await request.put({ url: `/erp/budget/update`, data })
  },
  updateBudgetStatus: async (id: number, status: number) => {
    return await request.put({ url: `/erp/budget/update-status`, params: { id, status } })
  },
  deleteBudget: async (id: number) => {
    return await request.delete({ url: `/erp/budget/delete?id=` + id })
  }
}
