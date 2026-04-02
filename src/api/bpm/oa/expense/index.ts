import request from '@/config/axios'

export type ExpenseItemVO = {
  id?: number
  expenseDate: string
  category: string
  amount: number
  invoiceNo?: string
  invoiceType?: number
  taxAmount?: number
  remark?: string
}

export type ExpenseVO = {
  id?: number
  expenseNo?: string
  userId?: number
  expenseType: number
  totalAmount?: number
  deptId?: number
  costCenterId?: number
  accountId?: number
  bizType?: string
  bizId?: number
  description: string
  attachmentUrls?: string
  status?: number
  processInstanceId?: string
  paymentId?: number
  createTime?: string
  items: ExpenseItemVO[]
}

// 创建费用报销
export const createExpense = async (data: ExpenseVO) => {
  return await request.post({ url: '/bpm/oa/expense/create', data })
}

// 更新费用报销
export const updateExpense = async (data: ExpenseVO) => {
  return await request.put({ url: '/bpm/oa/expense/update', data })
}

// 提交费用报销审批
export const submitExpense = async (id: number) => {
  return await request.post({ url: '/bpm/oa/expense/submit?id=' + id })
}

// 删除费用报销
export const deleteExpense = async (id: number) => {
  return await request.delete({ url: '/bpm/oa/expense/delete?id=' + id })
}

// 获得费用报销
export const getExpense = async (id: number) => {
  return await request.get({ url: '/bpm/oa/expense/get?id=' + id })
}

// 获得费用报销分页
export const getExpensePage = async (params: any) => {
  return await request.get({ url: '/bpm/oa/expense/page', params })
}
