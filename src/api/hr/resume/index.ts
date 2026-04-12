import request from '@/config/axios'

export interface ResumeVO {
  id: number
  name: string
  gender: number
  phone: string
  email: string
  avatarUrl: string
  birthDate: string
  currentCity: string
  workYears: number
  highestEducation: number
  currentCompany: string
  currentPosition: string
  jobStatus: number
  expectedPosition: string
  expectedCity: string
  expectedSalaryMin: number
  expectedSalaryMax: number
  availableDate: string
  selfEvaluation: string
  resumeUrl: string
  source: number
  sourceRemark: string
  status: number
  eliminateReason: string
  talentPoolId: number
  demandId: number
  ownerUserId: number
  ownerUserName: string
  remark: string
  processInstanceId: string
  createTime: Date
  educationList?: ResumeEducationVO[]
  workExpList?: ResumeWorkExpVO[]
  projectExpList?: ResumeProjectExpVO[]
  tagIds?: number[]
}

export interface ResumeEducationVO {
  id?: number
  resumeId?: number
  school: string
  major: string
  degree: number
  startDate: string
  endDate: string
  description?: string
}

export interface ResumeWorkExpVO {
  id?: number
  resumeId?: number
  company: string
  position: string
  department: string
  startDate: string
  endDate: string
  isCurrent: number
  description?: string
}

export interface ResumeProjectExpVO {
  id?: number
  resumeId?: number
  projectName: string
  role: string
  startDate: string
  endDate: string
  description?: string
}

export const ResumeApi = {
  getPage: async (params: any) => {
    return await request.get({ url: '/system/hr-resume/page', params })
  },
  get: async (id: number) => {
    return await request.get({ url: '/system/hr-resume/get', params: { id } })
  },
  create: async (data: ResumeVO) => {
    return await request.post({ url: '/system/hr-resume/create', data })
  },
  update: async (data: ResumeVO) => {
    return await request.put({ url: '/system/hr-resume/update', data })
  },
  delete: async (id: number) => {
    return await request.delete({ url: '/system/hr-resume/delete', params: { id } })
  },
  updateStatus: async (data: { id: number; status: number; eliminateReason?: string }) => {
    return await request.put({ url: '/system/hr-resume/update-status', data })
  },
  moveToTalentPool: async (data: { ids: number[]; talentPoolId: number }) => {
    return await request.put({ url: '/system/hr-resume/move-to-talent-pool', data })
  },
  activate: async (id: number) => {
    return await request.put({ url: '/system/hr-resume/activate', params: { id } })
  },
  checkDuplicate: async (params: { name: string; phone?: string; email?: string }) => {
    return await request.get({ url: '/system/hr-resume/check-duplicate', params })
  },
  batchTag: async (data: { ids: number[]; tagIds: number[] }) => {
    return await request.put({ url: '/system/hr-resume/batch-tag', data })
  },
  exportExcel: async (params: any) => {
    return await request.download({ url: '/system/hr-resume/export-excel', params })
  },
  importExcel: async (data: FormData) => {
    return await request.upload({ url: '/system/hr-resume/import-excel', data })
  },
  parseFile: async (data: FormData) => {
    return await request.upload({ url: '/system/hr-resume/parse-file', data })
  }
}
