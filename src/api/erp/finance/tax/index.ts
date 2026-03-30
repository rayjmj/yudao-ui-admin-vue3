import request from '@/config/axios'

export interface TaxTemplateVO {
  id: number
  name: string
  taxRate: number
  taxAccountId: number
  type: string
  status: number
  remark: string
  createTime: string
}

export const TaxTemplateApi = {
  getTaxTemplatePage: async (params: any) => {
    return await request.get({ url: `/erp/tax-template/page`, params })
  },
  getTaxTemplateSimpleList: async () => {
    return await request.get({ url: `/erp/tax-template/simple-list` })
  },
  getTaxTemplate: async (id: number) => {
    return await request.get({ url: `/erp/tax-template/get?id=` + id })
  },
  createTaxTemplate: async (data: TaxTemplateVO) => {
    return await request.post({ url: `/erp/tax-template/create`, data })
  },
  updateTaxTemplate: async (data: TaxTemplateVO) => {
    return await request.put({ url: `/erp/tax-template/update`, data })
  },
  deleteTaxTemplate: async (id: number) => {
    return await request.delete({ url: `/erp/tax-template/delete?id=` + id })
  }
}
