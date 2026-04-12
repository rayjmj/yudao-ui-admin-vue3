import request from '@/config/axios'

export interface InterviewRecordVO {
  id?: number
  resumeId: number
  round: number
  interviewType: number
  interviewTime: string
  interviewerUserId: number
  interviewerUserName?: string
  address?: string
  onlineUrl?: string
  feedback?: string
  rating?: number
  result?: number
  remark?: string
  createTime?: Date
}

export const InterviewApi = {
  getListByResumeId: async (resumeId: number) => {
    return await request.get({ url: '/system/hr-interview/list-by-resume', params: { resumeId } })
  },
  create: async (data: InterviewRecordVO) => {
    return await request.post({ url: '/system/hr-interview/create', data })
  },
  update: async (data: InterviewRecordVO) => {
    return await request.put({ url: '/system/hr-interview/update', data })
  },
  delete: async (id: number) => {
    return await request.delete({ url: '/system/hr-interview/delete', params: { id } })
  }
}
