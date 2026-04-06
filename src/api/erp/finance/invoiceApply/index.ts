import request from '@/config/axios'

export interface InvoiceApplyVO {
  id: number
  applyNo: string
  applyType: number
  orderId: number
  partnerId: number
  applyAmount: number
  invoiceTitle: string
  taxNo: string
  applyDate: Date
  status: number
  auditorId: number
  auditTime: Date
  invoiceId: number
  remark: string
}

export const InvoiceApplyApi = {
  getApplyPage: async (params: any) => {
    return await request.get({ url: `/erp/invoice-apply/page`, params })
  },
  getApply: async (id: number) => {
    return await request.get({ url: `/erp/invoice-apply/get?id=` + id })
  },
  createApply: async (data: InvoiceApplyVO) => {
    return await request.post({ url: `/erp/invoice-apply/create`, data })
  },
  updateApply: async (data: InvoiceApplyVO) => {
    return await request.put({ url: `/erp/invoice-apply/update`, data })
  },
  deleteApply: async (id: number) => {
    return await request.delete({ url: `/erp/invoice-apply/delete?id=` + id })
  },
  auditApply: async (id: number, approved: boolean) => {
    return await request.put({ url: `/erp/invoice-apply/audit`, params: { id, approved } })
  },
  submit: async (id: number) => {
    return await request.put({ url: '/erp/finance/invoice-apply/submit', params: { id } })
  }
}
