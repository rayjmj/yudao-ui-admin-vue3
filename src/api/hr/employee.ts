import request from '@/config/axios'

export interface HrEmployeeVO {
  id: number
  userId: number
  employeeNo: string
  name: string
  gender: number
  idCard: string
  birthDate: string
  education: number
  entryDate: string
  regularizationDate: string
  contractStartDate: string
  contractEndDate: string
  jobLevel: number
  employeeType: number
  status: number
  leaveDate: string
  emergencyContact: string
  emergencyMobile: string
  createTime: Date
}

export const HrEmployeeApi = {
  getPage: async (params: any) => {
    return await request.get({ url: '/system/hr-employee/page', params })
  },
  get: async (id: number) => {
    return await request.get({ url: '/system/hr-employee/get?id=' + id })
  },
  create: async (data: HrEmployeeVO) => {
    return await request.post({ url: '/system/hr-employee/create', data })
  },
  update: async (data: HrEmployeeVO) => {
    return await request.put({ url: '/system/hr-employee/update', data })
  },
  delete: async (id: number) => {
    return await request.delete({ url: '/system/hr-employee/delete?id=' + id })
  }
}
