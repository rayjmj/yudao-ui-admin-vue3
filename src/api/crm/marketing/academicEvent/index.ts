import request from '@/config/axios'

export interface AcademicEventVO {
  id: number
  name: string
  eventType: number
  status: number
  startTime: Date
  endTime: Date
  location: string
  budgetAmount: number
  actualCost: number
  ownerUserId: number
  remark: string
  participants: EventParticipantVO[]
  createTime: Date
}

export interface EventParticipantVO {
  id: number
  doctorId: number
  doctorName: string
  inviteStatus: number
  checkInStatus: number
  checkInTime: Date
  followUpCreated: boolean
  remark: string
}

export const AcademicEventApi = {
  getPage: async (params: any) => {
    return await request.get({ url: '/crm/academic-event/page', params })
  },
  get: async (id: number) => {
    return await request.get({ url: '/crm/academic-event/get?id=' + id })
  },
  create: async (data: AcademicEventVO) => {
    return await request.post({ url: '/crm/academic-event/create', data })
  },
  update: async (data: AcademicEventVO) => {
    return await request.put({ url: '/crm/academic-event/update', data })
  },
  delete: async (id: number) => {
    return await request.delete({ url: '/crm/academic-event/delete?id=' + id })
  }
}
