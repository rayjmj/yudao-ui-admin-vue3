import request from '@/config/axios'

export interface CustomerDepartmentVO {
  id: number
  customerId: number
  name: string
  contactPerson: string
  contactMobile: string
  installedDevices: string
  competitorInfo: string
  remark: string
  createTime: Date
}

export const CustomerDepartmentApi = {
  getPage: async (params: any) => {
    return await request.get({ url: '/crm/customer-department/page', params })
  },
  get: async (id: number) => {
    return await request.get({ url: '/crm/customer-department/get?id=' + id })
  },
  create: async (data: CustomerDepartmentVO) => {
    return await request.post({ url: '/crm/customer-department/create', data })
  },
  update: async (data: CustomerDepartmentVO) => {
    return await request.put({ url: '/crm/customer-department/update', data })
  },
  delete: async (id: number) => {
    return await request.delete({ url: '/crm/customer-department/delete?id=' + id })
  }
}
