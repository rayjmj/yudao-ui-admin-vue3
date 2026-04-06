import request from '@/config/axios'

export interface ExpenseVO {
  id?: number
  userId?: number
  expenseNo?: string
  expenseType?: number
  totalAmount?: number
  deptId?: number
  description?: string
  status?: number
  createTime?: Date
}

export const ExpenseApi = {
  getPage: (params: any) => request.get({ url: '/bpm/oa/expense/page', params }),
  get: (id: number) => request.get({ url: '/bpm/oa/expense/get', params: { id } }),
  create: (data: ExpenseVO) => request.post({ url: '/bpm/oa/expense/create', data }),
  update: (data: ExpenseVO) => request.put({ url: '/bpm/oa/expense/update', data }),
  delete: (id: number) => request.delete({ url: '/bpm/oa/expense/delete', params: { id } }),
  submit: (id: number) => request.put({ url: '/bpm/oa/expense/submit', params: { id } })
}
