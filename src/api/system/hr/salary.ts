import request from '@/config/axios'

export interface SalaryStructureVO {
  id?: number
  name: string
  applyPostIds?: string
  status?: number
  remark?: string
  createTime?: Date
}

export interface SocialInsuranceSchemeVO {
  id?: number
  name: string
  city: string
  pensionCompanyRate?: number
  pensionPersonalRate?: number
  medicalCompanyRate?: number
  medicalPersonalRate?: number
  unemploymentCompanyRate?: number
  unemploymentPersonalRate?: number
  injuryCompanyRate?: number
  maternityCompanyRate?: number
  housingFundCompanyRate?: number
  housingFundPersonalRate?: number
  baseMin?: number
  baseMax?: number
  status?: number
  createTime?: Date
}

export interface EmployeeSalaryVO {
  id?: number
  employeeId: number
  structureId?: number
  insuranceSchemeId?: number
  baseSalary?: number
  postSalary?: number
  performanceSalary?: number
  insuranceBase?: number
  housingFundBase?: number
  bankName?: string
  bankAccount?: string
  effectiveDate?: Date
  processInstanceId?: string
  createTime?: Date
}

export interface SalaryRecordVO {
  id?: number
  salaryMonth: string
  deptId?: number
  totalEmployees?: number
  totalGross?: number
  totalDeduction?: number
  totalNet?: number
  totalCompanyCost?: number
  status?: number
  processInstanceId?: string
  paymentId?: number
  journalEntryId?: number
  createTime?: Date
}

export const SalaryStructureApi = {
  getPage: (params: any) => request.get({ url: '/system/hr-salary/structure/page', params }),
  get: (id: number) => request.get({ url: '/system/hr-salary/structure/get', params: { id } }),
  create: (data: SalaryStructureVO) => request.post({ url: '/system/hr-salary/structure/create', data }),
  update: (data: SalaryStructureVO) => request.put({ url: '/system/hr-salary/structure/update', data }),
  delete: (id: number) => request.delete({ url: '/system/hr-salary/structure/delete', params: { id } })
}

export const SocialInsuranceSchemeApi = {
  getPage: (params: any) => request.get({ url: '/system/hr-salary/insurance-scheme/page', params }),
  get: (id: number) => request.get({ url: '/system/hr-salary/insurance-scheme/get', params: { id } }),
  create: (data: SocialInsuranceSchemeVO) => request.post({ url: '/system/hr-salary/insurance-scheme/create', data }),
  update: (data: SocialInsuranceSchemeVO) => request.put({ url: '/system/hr-salary/insurance-scheme/update', data }),
  delete: (id: number) => request.delete({ url: '/system/hr-salary/insurance-scheme/delete', params: { id } })
}

export const EmployeeSalaryApi = {
  getPage: (params: any) => request.get({ url: '/system/hr-salary/employee-salary/page', params }),
  get: (id: number) => request.get({ url: '/system/hr-salary/employee-salary/get', params: { id } }),
  create: (data: EmployeeSalaryVO) => request.post({ url: '/system/hr-salary/employee-salary/create', data }),
  update: (data: EmployeeSalaryVO) => request.put({ url: '/system/hr-salary/employee-salary/update', data }),
  delete: (id: number) => request.delete({ url: '/system/hr-salary/employee-salary/delete', params: { id } })
}

export const SalaryRecordApi = {
  getPage: (params: any) => request.get({ url: '/system/hr-salary/record/page', params }),
  get: (id: number) => request.get({ url: '/system/hr-salary/record/get', params: { id } }),
  create: (data: SalaryRecordVO) => request.post({ url: '/system/hr-salary/record/create', data }),
  update: (data: SalaryRecordVO) => request.put({ url: '/system/hr-salary/record/update', data }),
  delete: (id: number) => request.delete({ url: '/system/hr-salary/record/delete', params: { id } })
}
