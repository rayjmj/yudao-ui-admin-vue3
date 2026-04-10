import request from '@/config/axios'

/** 与后端 BpmOaPaymentRequestSaveReqVO / DO 对齐 */
export interface PaymentRequestVO {
  id?: number
  userId?: number
  requestNo?: string
  paymentType?: number
  payeeName?: string
  payeeBank?: string
  payeeAccount?: string
  amount?: number
  deptId?: number
  costCenterId?: number
  accountId?: number
  contractNo?: string
  purchaseOrderId?: number
  invoiceReceived?: boolean
  expectedDate?: string
  description?: string
  attachmentUrls?: string
  status?: number
  processInstanceId?: string
  paymentId?: number
  createTime?: Date
}

export const PaymentRequestApi = {
  getPage: (params: any) => request.get({ url: '/bpm/oa/payment-request/page', params }),
  get: (id: number) => request.get({ url: '/bpm/oa/payment-request/get', params: { id } }),
  create: (data: PaymentRequestVO) => request.post({ url: '/bpm/oa/payment-request/create', data }),
  update: (data: PaymentRequestVO) => request.put({ url: '/bpm/oa/payment-request/update', data }),
  delete: (id: number) => request.delete({ url: '/bpm/oa/payment-request/delete', params: { id } }),
  /** 后端为 POST /submit */
  submit: (id: number) =>
    request.post({ url: '/bpm/oa/payment-request/submit', params: { id } })
}
