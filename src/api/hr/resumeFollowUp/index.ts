import request from '@/config/axios'

export interface ResumeFollowUpVO {
  id?: number
  resumeId: number
  type: number
  content: string
  nextFollowUpTime?: string
  createTime?: Date
  creatorName?: string
}

export const ResumeFollowUpApi = {
  getListByResumeId: async (resumeId: number) => {
    return await request.get({ url: '/system/hr-resume-follow-up/list-by-resume', params: { resumeId } })
  },
  create: async (data: ResumeFollowUpVO) => {
    return await request.post({ url: '/system/hr-resume-follow-up/create', data })
  }
}
