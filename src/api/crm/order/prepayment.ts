import request from '@/config/axios'

// 预付款 VO
export interface OrderPrepaymentVO {
  id?: number
  paymentNo?: string
  customerId: number
  customerName?: string
  paymentType: number
  paymentAmount: number
  advanceAmount?: number
  remainingAmount?: number
  paymentMethod?: number
  paymentDate?: string
  paymentImages?: string
  status?: number
  usedAmount?: number
  balanceAmount?: number
  confirmUserId?: number
  confirmUserName?: string
  confirmTime?: string
  remark?: string
  createTime?: string
}

// 获取预付款分页
export const getOrderPrepaymentPage = (params: any) => {
  return request.get({ url: '/crm/order-prepayment/page', params })
}

// 获取预付款详情
export const getOrderPrepayment = (id: number) => {
  return request.get({ url: '/crm/order-prepayment/get', params: { id } })
}

// 创建预付款
export const createOrderPrepayment = (data: OrderPrepaymentVO) => {
  return request.post({ url: '/crm/order-prepayment/create', data })
}

// 更新预付款
export const updateOrderPrepayment = (data: OrderPrepaymentVO) => {
  return request.put({ url: '/crm/order-prepayment/update', data })
}

// 删除预付款
export const deleteOrderPrepayment = (id: number) => {
  return request.delete({ url: '/crm/order-prepayment/delete', params: { id } })
}

// 确认预付款
export const confirmPrepayment = (id: number) => {
  return request.put({ url: '/crm/order-prepayment/confirm', params: { id } })
}

// 获取客户预付款列表
export const getOrderPrepaymentListByCustomerId = (customerId: number) => {
  return request.get({ url: '/crm/order-prepayment/list-by-customer-id', params: { customerId } })
}
