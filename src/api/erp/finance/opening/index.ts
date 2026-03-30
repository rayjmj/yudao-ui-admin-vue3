import request from '@/config/axios'

export interface OpeningBalanceVO {
  accountId: number
  accountCode: string
  accountName: string
  rootType: number
  debitAmount: number
  creditAmount: number
}

export interface OpeningBalanceSaveVO {
  fiscalYearId: number
  items: { accountId: number; debitAmount: number; creditAmount: number }[]
}

export const OpeningBalanceApi = {
  getOpeningBalanceList: async (fiscalYearId: number) => {
    return await request.get({ url: `/erp/opening-balance/list`, params: { fiscalYearId } })
  },
  importOpeningBalance: async (data: OpeningBalanceSaveVO) => {
    return await request.post({ url: `/erp/opening-balance/import`, data })
  }
}
