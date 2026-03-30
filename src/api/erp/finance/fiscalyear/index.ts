import request from '@/config/axios'

export interface FiscalYearVO {
  id: number
  name: string
  startDate: string
  endDate: string
  closed: boolean
  remark: string
}

export interface FiscalPeriodVO {
  id: number
  fiscalYearId: number
  name: string
  startDate: string
  endDate: string
  closed: boolean
  sort: number
}

export const FiscalYearApi = {
  getFiscalYearPage: async (params: any) => {
    return await request.get({ url: `/erp/fiscal-year/page`, params })
  },
  getFiscalYear: async (id: number) => {
    return await request.get({ url: `/erp/fiscal-year/get?id=` + id })
  },
  getFiscalYearSimpleList: async () => {
    return await request.get({ url: `/erp/fiscal-year/simple-list` })
  },
  getPeriodList: async (fiscalYearId: number) => {
    return await request.get({ url: `/erp/fiscal-year/period-list?fiscalYearId=` + fiscalYearId })
  },
  createFiscalYear: async (data: FiscalYearVO) => {
    return await request.post({ url: `/erp/fiscal-year/create`, data })
  },
  updateFiscalYear: async (data: FiscalYearVO) => {
    return await request.put({ url: `/erp/fiscal-year/update`, data })
  },
  updateFiscalYearClosed: async (id: number, closed: boolean) => {
    return await request.put({ url: `/erp/fiscal-year/update-closed`, params: { id, closed } })
  },
  updatePeriodClosed: async (id: number, closed: boolean) => {
    return await request.put({ url: `/erp/fiscal-year/update-period-closed`, params: { id, closed } })
  },
  deleteFiscalYear: async (id: number) => {
    return await request.delete({ url: `/erp/fiscal-year/delete?id=` + id })
  }
}
