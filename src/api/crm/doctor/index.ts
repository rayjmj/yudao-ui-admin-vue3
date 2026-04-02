import request from '@/config/axios'

export interface DoctorVO {
  id: number
  customerId: number
  departmentId: number
  name: string
  title: string
  specialty: string
  kolLevel: number
  academicInfo: string
  trainingCertified: boolean
  remark: string
  createTime: Date
}

export const DoctorApi = {
  getPage: async (params: any) => {
    return await request.get({ url: '/crm/doctor/page', params })
  },
  get: async (id: number) => {
    return await request.get({ url: '/crm/doctor/get?id=' + id })
  },
  create: async (data: DoctorVO) => {
    return await request.post({ url: '/crm/doctor/create', data })
  },
  update: async (data: DoctorVO) => {
    return await request.put({ url: '/crm/doctor/update', data })
  },
  delete: async (id: number) => {
    return await request.delete({ url: '/crm/doctor/delete?id=' + id })
  }
}
