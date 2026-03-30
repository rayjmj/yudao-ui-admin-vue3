import request from '@/config/axios'

export interface BankStatementVO {
  id: number
  bankAccountId: number
  bankAccountNo: string
  bankAccountName: string
  transactionDate: string
  amount: number
  direction: number
  counterpartyName: string
  counterpartyAccountNo: string
  purpose: string
  bankSerialNo: string
  reconcileStatus: number
  reconcileVoucherType: string
  reconcileVoucherId: number
  reconcileTime: string
  remark: string
}

export const BankStatementApi = {
  getBankStatementPage: async (params: any) => {
    return await request.get({ url: `/erp/bank-statement/page`, params })
  },
  getBankStatement: async (id: number) => {
    return await request.get({ url: `/erp/bank-statement/get?id=` + id })
  },
  fetchStatements: async (bankAccountId: number, startDate: string, endDate: string) => {
    return await request.post({
      url: `/erp/bank-statement/fetch`,
      params: { bankAccountId, startDate, endDate }
    })
  },
  autoReconcile: async (bankAccountId: number) => {
    return await request.post({ url: `/erp/bank-statement/auto-reconcile`, params: { bankAccountId } })
  },
  manualReconcile: async (statementId: number, voucherType: string, voucherId: number) => {
    return await request.post({
      url: `/erp/bank-statement/manual-reconcile`,
      params: { statementId, voucherType, voucherId }
    })
  },
  cancelReconcile: async (statementId: number) => {
    return await request.post({ url: `/erp/bank-statement/cancel-reconcile`, params: { statementId } })
  }
}
