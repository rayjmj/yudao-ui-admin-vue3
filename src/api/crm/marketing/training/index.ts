import request from '@/config/axios'

export interface TrainingVO {
  id: number
  name: string
  trainingType: number
  startTime: Date
  endTime: Date
  location: string
  budgetAmount: number
  ownerUserId: number
  remark: string
  records: TrainingRecordVO[]
  createTime: Date
}

export interface TrainingRecordVO {
  id: number
  doctorId: number
  doctorName: string
  examResult: number
  certified: boolean
  certNo: string
  remark: string
}

export const TrainingApi = {
  getPage: async (params: any) => {
    return await request.get({ url: '/crm/training/page', params })
  },
  get: async (id: number) => {
    return await request.get({ url: '/crm/training/get?id=' + id })
  },
  create: async (data: TrainingVO) => {
    return await request.post({ url: '/crm/training/create', data })
  },
  update: async (data: TrainingVO) => {
    return await request.put({ url: '/crm/training/update', data })
  },
  delete: async (id: number) => {
    return await request.delete({ url: '/crm/training/delete?id=' + id })
  }
}
