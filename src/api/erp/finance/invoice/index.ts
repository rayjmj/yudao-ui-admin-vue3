import request from '@/config/axios'

export interface InvoiceVO {
  id: number
  invoiceNo: string
  invoiceType: number
  invoiceCode: string
  invoiceNumber: string
  invoiceDate: Date
  buyerName: string
  buyerTaxNo: string
  sellerName: string
  sellerTaxNo: string
  totalAmount: number
  taxExclusiveAmount: number
  taxAmount: number
  taxRate: number
  bizId: number
  bizType: number
  status: number
  verifyDate: Date
  fileUrl: string
  remark: string
}

export const InvoiceApi = {
  getInvoicePage: async (params: any) => {
    return await request.get({ url: `/erp/invoice/page`, params })
  },
  getInvoice: async (id: number) => {
    return await request.get({ url: `/erp/invoice/get?id=` + id })
  },
  createInvoice: async (data: InvoiceVO) => {
    return await request.post({ url: `/erp/invoice/create`, data })
  },
  updateInvoice: async (data: InvoiceVO) => {
    return await request.put({ url: `/erp/invoice/update`, data })
  },
  deleteInvoice: async (id: number) => {
    return await request.delete({ url: `/erp/invoice/delete?id=` + id })
  },
  verifyInvoice: async (id: number) => {
    return await request.put({ url: `/erp/invoice/verify?id=` + id })
  },
  voidInvoice: async (id: number) => {
    return await request.put({ url: `/erp/invoice/void?id=` + id })
  }
}
