import request from '@/config/axios'

export type EmployeeTransferVO = {
  id?: number
  employeeId: number
  transferType: number
  effectiveDate: string
  oldDeptId?: number
  newDeptId?: number
  oldPostId?: number
  newPostId?: number
  oldJobLevel?: number
  newJobLevel?: number
  oldSalary?: number
  newSalary?: number
  reason: string
  attachmentUrls?: string
  status?: number
  createTime?: string
}

export const EmployeeTransferApi = {
  createTransfer: async (data: EmployeeTransferVO) => {
    return await request.post({ url: '/system/hr/employee-transfer/create', data })
  },
  updateTransfer: async (data: EmployeeTransferVO) => {
    return await request.put({ url: '/system/hr/employee-transfer/update', data })
  },
  deleteTransfer: async (id: number) => {
    return await request.delete({ url: '/system/hr/employee-transfer/delete?id=' + id })
  },
  getTransfer: async (id: number) => {
    return await request.get({ url: '/system/hr/employee-transfer/get?id=' + id })
  },
  getTransferPage: async (params: any) => {
    return await request.get({ url: '/system/hr/employee-transfer/page', params })
  },
  effectTransfer: async (id: number) => {
    return await request.post({ url: '/system/hr/employee-transfer/effect?id=' + id })
  },
  submit: async (id: number) => {
    return await request.put({ url: '/system/hr/employee-transfer/submit', params: { id } })
  }
}
