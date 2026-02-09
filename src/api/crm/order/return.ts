import request from '@/config/axios'

// 退货单 VO
export interface OrderReturnVO {
  id?: number
  returnNo?: string
  orderId: number
  orderNo?: string
  returnChannel?: string
  returnCategory?: string
  returnDate?: string
  customerId?: number
  customerName?: string
  returnType: number
  returnReason?: string
  returnAmount?: number
  status?: number
  applyUserId?: number
  applyUserName?: string
  applyTime?: string
  auditUserId?: number
  auditUserName?: string
  auditTime?: string
  auditRemark?: string
  remark?: string
  createTime?: string
  products?: OrderReturnProductVO[]
}

// 退货产品 VO
export interface OrderReturnProductVO {
  id?: number
  orderProductId?: number
  productId: number
  productName?: string
  productNo?: string
  specModel?: string
  returnCount: number
  returnPrice?: number
  returnTotalPrice?: number
}

// 获取退货单分页
export const getOrderReturnPage = (params: any) => {
  return request.get({ url: '/crm/order-return/page', params })
}

// 获取退货单详情
export const getOrderReturn = (id: number) => {
  return request.get({ url: '/crm/order-return/get', params: { id } })
}

// 创建退货单
export const createOrderReturn = (data: OrderReturnVO) => {
  return request.post({ url: '/crm/order-return/create', data })
}

// 更新退货单
export const updateOrderReturn = (data: OrderReturnVO) => {
  return request.put({ url: '/crm/order-return/update', data })
}

// 删除退货单
export const deleteOrderReturn = (id: number) => {
  return request.delete({ url: '/crm/order-return/delete', params: { id } })
}

// 提交退货申请
export const submitOrderReturn = (id: number) => {
  return request.put({ url: '/crm/order-return/submit', params: { id } })
}

// 审核退货单
export const auditOrderReturn = (id: number, status: number, remark?: string) => {
  return request.put({ url: '/crm/order-return/audit', params: { id, status, remark } })
}
