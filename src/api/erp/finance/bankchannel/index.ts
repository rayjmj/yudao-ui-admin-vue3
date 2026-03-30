import request from '@/config/axios'

export interface BankChannelVO {
  id: number
  bankCode: string
  bankName: string
  merchantId: string
  apiBaseUrl: string
  apiKey: string
  apiSecret: string
  status: number
  remark: string
}

export const BankChannelApi = {
  getBankChannelPage: async (params: any) => {
    return await request.get({ url: `/erp/bank-channel/page`, params })
  },
  getBankChannelSimpleList: async () => {
    return await request.get({ url: `/erp/bank-channel/simple-list` })
  },
  getBankChannel: async (id: number) => {
    return await request.get({ url: `/erp/bank-channel/get?id=` + id })
  },
  createBankChannel: async (data: BankChannelVO) => {
    return await request.post({ url: `/erp/bank-channel/create`, data })
  },
  updateBankChannel: async (data: BankChannelVO) => {
    return await request.put({ url: `/erp/bank-channel/update`, data })
  },
  deleteBankChannel: async (id: number) => {
    return await request.delete({ url: `/erp/bank-channel/delete?id=` + id })
  }
}
