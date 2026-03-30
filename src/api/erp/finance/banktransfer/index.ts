import request from '@/config/axios'

export interface BankTransferVO {
  id: number
  no: string
  channelId: number
  bankAccountId: number
  totalAmount: number
  totalCount: number
  status: number
  bankSerialNo: string
  submitTime: string
  finishTime: string
  failReason: string
  remark: string
  items?: BankTransferItemVO[]
}

export interface BankTransferItemVO {
  id: number
  transferId: number
  payeeAccountNo: string
  payeeName: string
  payeeBankName: string
  payeeBankCode: string
  amount: number
  currency: string
  purpose: string
  status: number
}

export const BankTransferApi = {
  getBankTransferPage: async (params: any) => {
    return await request.get({ url: `/erp/bank-transfer/page`, params })
  },
  getBankTransfer: async (id: number) => {
    return await request.get({ url: `/erp/bank-transfer/get?id=` + id })
  },
  createBankTransfer: async (data: BankTransferVO) => {
    return await request.post({ url: `/erp/bank-transfer/create`, data })
  },
  updateBankTransfer: async (data: BankTransferVO) => {
    return await request.put({ url: `/erp/bank-transfer/update`, data })
  },
  deleteBankTransfer: async (id: number) => {
    return await request.delete({ url: `/erp/bank-transfer/delete?id=` + id })
  },
  submitBankTransfer: async (id: number) => {
    return await request.post({ url: `/erp/bank-transfer/submit?id=` + id })
  },
  refreshBankTransferStatus: async (id: number) => {
    return await request.post({ url: `/erp/bank-transfer/refresh-status?id=` + id })
  }
}
