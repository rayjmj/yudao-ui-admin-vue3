import request from '@/config/axios'

// 余额流水 VO
export interface BalanceRecordVO {
  id?: number
  customerId?: number
  customerName?: string
  sourceNo?: string
  sourceName?: string
  recordType?: number
  updateEvent?: string
  amount?: number
  originalAmount?: number
  changeAmount?: number
  balanceAmount?: number
  flowTime?: string
  remark?: string
  createTime?: string
}

// 获取余额流水分页
export const getBalanceRecordPage = (params: any) => {
  return request.get({ url: '/crm/balance-record/page', params })
}

// 获取余额流水详情
export const getBalanceRecord = (id: number) => {
  return request.get({ url: '/crm/balance-record/get', params: { id } })
}

// 获取客户余额流水列表
export const getBalanceRecordListByCustomerId = (customerId: number) => {
  return request.get({ url: '/crm/balance-record/list-by-customer-id', params: { customerId } })
}
