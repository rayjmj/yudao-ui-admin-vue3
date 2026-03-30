import request from '@/config/axios'

export interface BankAccountVO {
  id: number
  channelId: number
  bankAccountNo: string
  bankAccountName: string
  bankName: string
  bankBranchName: string
  currency: string
  chartAccountId: number
  status: number
  remark: string
}

export const BankAccountApi = {
  getBankAccountPage: async (params: any) => {
    return await request.get({ url: `/erp/bank-account/page`, params })
  },
  getBankAccountSimpleList: async () => {
    return await request.get({ url: `/erp/bank-account/simple-list` })
  },
  getBankAccount: async (id: number) => {
    return await request.get({ url: `/erp/bank-account/get?id=` + id })
  },
  createBankAccount: async (data: BankAccountVO) => {
    return await request.post({ url: `/erp/bank-account/create`, data })
  },
  updateBankAccount: async (data: BankAccountVO) => {
    return await request.put({ url: `/erp/bank-account/update`, data })
  },
  deleteBankAccount: async (id: number) => {
    return await request.delete({ url: `/erp/bank-account/delete?id=` + id })
  }
}
