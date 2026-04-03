import request from '@/config/axios'

export interface RegistrationCertVO {
  id: number
  productId: number
  certNo: string
  certName: string
  deviceClass: number
  registrant: string
  manufacturer: string
  validFrom: string
  validTo: string
  scope: string
  fileUrl: string
  status: number
  createTime: Date
}

export const RegistrationCertApi = {
  getPage: async (params: any) => {
    return await request.get({ url: '/crm/compliance/registration-cert/page', params })
  },
  get: async (id: number) => {
    return await request.get({ url: '/crm/compliance/registration-cert/get?id=' + id })
  },
  create: async (data: RegistrationCertVO) => {
    return await request.post({ url: '/crm/compliance/registration-cert/create', data })
  },
  update: async (data: RegistrationCertVO) => {
    return await request.put({ url: '/crm/compliance/registration-cert/update', data })
  },
  delete: async (id: number) => {
    return await request.delete({ url: '/crm/compliance/registration-cert/delete?id=' + id })
  }
}
