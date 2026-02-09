import request from '@/config/axios'

export interface OrderVO {
  id: number
  no: string
  type: number
  customerId: number
  customerName?: string
  contactId?: number
  contactName?: string
  contactMobile?: string
  ownerUserId: number
  ownerUserName?: string
  ownerUserDeptName?: string
  orderDate: Date
  deliveryDate?: Date
  deliveryAddress?: string
  status: number
  totalProductPrice: number
  discountPercent: number
  totalPrice: number
  paidAmount: number
  unpaidAmount: number
  logisticsNo?: string
  logisticsCompany?: string
  auditUserId?: number
  auditUserName?: string
  auditTime?: Date
  remark?: string
  createTime?: Date
  creator?: string
  products?: OrderProductVO[]
}

export interface OrderProductVO {
  id?: number
  productId: number
  productName?: string
  productNo?: string
  productUnit?: string
  productPrice: number
  orderPrice?: number
  count: number
  totalPrice?: number
  specModel?: string
  bc?: string
  power?: string
  dia?: string
  axis?: string
  cyl?: string
  eyeSide?: string
  useType?: string
  manufacturer?: string
  batchNo?: string
  orderStatus?: string
  stockQuantity?: number
  deliveredQuantity?: number
  remark?: string
}

// 查询订单分页
export const getOrderPage = async (params) => {
  return await request.get({ url: `/crm/order/page`, params })
}

// 查询订单详情
export const getOrder = async (id: number) => {
  return await request.get({ url: `/crm/order/get?id=` + id })
}

// 新增订单
export const createOrder = async (data: OrderVO) => {
  return await request.post({ url: `/crm/order/create`, data })
}

// 修改订单
export const updateOrder = async (data: OrderVO) => {
  return await request.put({ url: `/crm/order/update`, data })
}

// 删除订单
export const deleteOrder = async (id: number) => {
  return await request.delete({ url: `/crm/order/delete?id=` + id })
}

// 提交订单
export const submitOrder = async (id: number) => {
  return await request.put({ url: `/crm/order/submit?id=${id}` })
}

// 审核订单
export const auditOrder = async (id: number, status: number) => {
  return await request.put({ url: `/crm/order/audit?id=${id}&status=${status}` })
}

// 取消订单
export const cancelOrder = async (id: number) => {
  return await request.put({ url: `/crm/order/cancel?id=${id}` })
}

// 获得客户的订单列表
export const getOrderListByCustomerId = async (customerId: number) => {
  return await request.get({ url: `/crm/order/list-by-customer-id?customerId=${customerId}` })
}

// 导出订单 Excel
export const exportOrder = async (params) => {
  return await request.download({ url: `/crm/order/export-excel`, params })
}
