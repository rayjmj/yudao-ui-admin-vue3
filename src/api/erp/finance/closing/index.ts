import request from '@/config/axios'

export interface PeriodClosingVO {
  id: number
  fiscalYearId: number
  fiscalPeriodId: number
  closingDate: string
  status: number
  remark: string
  createTime: string
}

export const PeriodClosingApi = {
  executePeriodClosing: async (data: any) => {
    return await request.post({ url: `/erp/finance-report/period-closing`, params: { fiscalPeriodId: data.fiscalPeriodId } })
  }
}
