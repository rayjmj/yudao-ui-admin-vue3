import request from '@/config/axios'

export type DeliveryConfirmationVO = {
  id?: number
  confirmationNo?: string
  saleOutId: number
  customerId: number
  dealerId?: number
  confirmationToken?: string
  confirmTime?: string
  confirmMethod?: number
  signerName?: string
  signerPhone?: string
  photoUrls?: string
  creditTermDays?: number
  dueDate?: string
  status?: number
  remark?: string
  createTime?: string
}

export const DeliveryConfirmationApi = {
  createConfirmation: async (saleOutId: number, customerId: number, creditTermDays?: number) => {
    return await request.post({
      url: '/erp/delivery-confirmation/create',
      params: { saleOutId, customerId, creditTermDays }
    })
  },
  confirmBySales: async (id: number, signerName: string) => {
    return await request.post({
      url: '/erp/delivery-confirmation/confirm-by-sales',
      params: { id, signerName }
    })
  },
  getConfirmation: async (id: number) => {
    return await request.get({ url: '/erp/delivery-confirmation/get?id=' + id })
  },
  getConfirmationPage: async (params: any) => {
    return await request.get({ url: '/erp/delivery-confirmation/page', params })
  }
}
