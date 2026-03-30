import request from '@/config/axios'

export interface GlEntryVO {
  id: number
  postingDate: string
  accountId: number
  accountCode: string
  accountName: string
  debitAmount: number
  creditAmount: number
  voucherType: string
  voucherId: number
  voucherNo: string
  fiscalYearId: number
  fiscalPeriodId: number
  costCenterId: number
  remark: string
  isReversed: boolean
  createTime: string
}

export const GlEntryApi = {
  getGlEntryPage: async (params: any) => {
    return await request.get({ url: `/erp/gl-entry/page`, params })
  }
}
