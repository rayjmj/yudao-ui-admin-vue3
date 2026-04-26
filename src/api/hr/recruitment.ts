import request from '@/config/axios'

export interface RecruitmentDemandVO {
  id?: number
  positionName: string
  deptId?: number
  count?: number
  requirements?: string
  deadline?: Date
  recruiterId?: number
  status?: number
  processInstanceId?: string
  createTime?: Date
}

export interface CandidateVO {
  id?: number
  demandId?: number
  name: string
  mobile?: string
  email?: string
  resumeUrl?: string
  status?: number
  remark?: string
  createTime?: Date
}

export interface TrainingPlanVO {
  id?: number
  name: string
  targetAudience?: string
  startDate?: Date
  endDate?: Date
  status?: number
  remark?: string
  createTime?: Date
}

export interface TrainingRecordVO {
  id?: number
  courseId: number
  employeeId: number
  attendStatus?: number
  score?: number
  feedback?: string
  createTime?: Date
}

export const RecruitmentDemandApi = {
  getPage: (params: any) => request.get({ url: '/system/hr-recruitment/demand/page', params }),
  get: (id: number) => request.get({ url: '/system/hr-recruitment/demand/get', params: { id } }),
  create: (data: RecruitmentDemandVO) => request.post({ url: '/system/hr-recruitment/demand/create', data }),
  update: (data: RecruitmentDemandVO) => request.put({ url: '/system/hr-recruitment/demand/update', data }),
  delete: (id: number) => request.delete({ url: '/system/hr-recruitment/demand/delete', params: { id } }),
  submit: (id: number) => request.put({ url: '/system/hr-recruitment/demand/submit', params: { id } })
}

export const CandidateApi = {
  getPage: (params: any) => request.get({ url: '/system/hr-recruitment/candidate/page', params }),
  get: (id: number) => request.get({ url: '/system/hr-recruitment/candidate/get', params: { id } }),
  create: (data: CandidateVO) => request.post({ url: '/system/hr-recruitment/candidate/create', data }),
  update: (data: CandidateVO) => request.put({ url: '/system/hr-recruitment/candidate/update', data }),
  delete: (id: number) => request.delete({ url: '/system/hr-recruitment/candidate/delete', params: { id } })
}

export const TrainingPlanApi = {
  getPage: (params: any) => request.get({ url: '/system/hr-training/plan/page', params }),
  get: (id: number) => request.get({ url: '/system/hr-training/plan/get', params: { id } }),
  create: (data: TrainingPlanVO) => request.post({ url: '/system/hr-training/plan/create', data }),
  update: (data: TrainingPlanVO) => request.put({ url: '/system/hr-training/plan/update', data }),
  delete: (id: number) => request.delete({ url: '/system/hr-training/plan/delete', params: { id } })
}

export const TrainingRecordApi = {
  getPage: (params: any) => request.get({ url: '/system/hr-training/record/page', params }),
  get: (id: number) => request.get({ url: '/system/hr-training/record/get', params: { id } }),
  create: (data: TrainingRecordVO) => request.post({ url: '/system/hr-training/record/create', data }),
  update: (data: TrainingRecordVO) => request.put({ url: '/system/hr-training/record/update', data }),
  delete: (id: number) => request.delete({ url: '/system/hr-training/record/delete', params: { id } })
}
