import request from '@/config/axios'

export interface JournalEntryVO {
  id: number
  no: string
  voucherType: number
  postingDate: string
  fiscalYearId: number
  fiscalPeriodId: number
  totalDebit: number
  totalCredit: number
  status: number
  attachmentUrl: string
  remark: string
  financeUserId: number
  financeUserName: string
  auditorId: number
  auditorName: string
  auditTime: string
  createTime: string
  items?: JournalEntryItemVO[]
}

export interface JournalEntryItemVO {
  id: number
  journalEntryId: number
  accountId: number
  accountCode: string
  accountName: string
  summary: string
  debitAmount: number
  creditAmount: number
  costCenterId: number
  sort: number
}

export const JournalEntryApi = {
  getJournalEntryPage: async (params: any) => {
    return await request.get({ url: `/erp/journal-entry/page`, params })
  },
  getJournalEntry: async (id: number) => {
    return await request.get({ url: `/erp/journal-entry/get?id=` + id })
  },
  createJournalEntry: async (data: JournalEntryVO) => {
    return await request.post({ url: `/erp/journal-entry/create`, data })
  },
  updateJournalEntry: async (data: JournalEntryVO) => {
    return await request.put({ url: `/erp/journal-entry/update`, data })
  },
  updateJournalEntryStatus: async (id: number, status: number) => {
    return await request.put({ url: `/erp/journal-entry/update-status`, params: { id, status } })
  },
  deleteJournalEntry: async (ids: number[]) => {
    return await request.delete({ url: `/erp/journal-entry/delete`, params: { ids: ids.join(',') } })
  },
  exportJournalEntry: async (params: any) => {
    return await request.download({ url: `/erp/journal-entry/export-excel`, params })
  }
}
