import request from '@/config/axios'

/** 与后端 BpmOaExpenseController、BpmOaExpenseSaveReqVO 对齐 */
export interface BpmOaExpenseItemVO {
  id?: number
  expenseDate?: string
  category: string
  amount: number
  invoiceNo?: string
  invoiceType?: number
  taxAmount?: number
  remark?: string
}

export interface BpmOaExpenseVO {
  id?: number
  expenseNo?: string
  userId?: number
  /** 1-差旅 2-交通 3-餐饮 4-办公用品 5-业务招待 6-通讯 7-其他 */
  expenseType?: number
  totalAmount?: number
  deptId?: number
  costCenterId?: number
  accountId?: number
  bizType?: string
  bizId?: number
  description?: string
  attachmentUrls?: string
  status?: number
  processInstanceId?: string
  paymentId?: number
  createTime?: Date
  items?: BpmOaExpenseItemVO[]
}

export const ExpenseReimbursementApi = {
  getPage: (params: any) => request.get({ url: '/bpm/oa/expense/page', params }),
  get: (id: number) => request.get({ url: '/bpm/oa/expense/get', params: { id } }),
  create: (data: BpmOaExpenseVO) => request.post({ url: '/bpm/oa/expense/create', data }),
  update: (data: BpmOaExpenseVO) => request.put({ url: '/bpm/oa/expense/update', data }),
  delete: (id: number) => request.delete({ url: '/bpm/oa/expense/delete', params: { id } }),
  /** 后端为 POST /submit */
  submit: (id: number) => request.post({ url: '/bpm/oa/expense/submit', params: { id } })
}
