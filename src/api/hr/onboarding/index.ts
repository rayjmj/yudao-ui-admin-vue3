import request from '@/config/axios'

export interface OnboardingVO {
  id?: number
  resumeId: number
  resumeName?: string
  name?: string
  deptId?: number
  deptName?: string
  postId?: number
  postName?: string
  entryDate: string
  salary?: number
  employeeId?: number
  status?: number
  processInstanceId?: string
  remark?: string
  createTime?: Date
}

export const OnboardingApi = {
  getPage: async (params: any) => {
    return await request.get({ url: '/system/hr-onboarding/page', params })
  },
  get: async (id: number) => {
    return await request.get({ url: '/system/hr-onboarding/get', params: { id } })
  },
  create: async (data: OnboardingVO) => {
    return await request.post({ url: '/system/hr-onboarding/create', data })
  },
  submit: async (id: number) => {
    return await request.put({ url: '/system/hr-onboarding/submit', params: { id } })
  },
  approve: async (id: number) => {
    return await request.put({ url: '/system/hr-onboarding/approve', params: { id } })
  },
  reject: async (id: number, reason?: string) => {
    return await request.put({ url: '/system/hr-onboarding/reject', params: { id, reason } })
  }
}
