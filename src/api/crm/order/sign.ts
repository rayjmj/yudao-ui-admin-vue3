import request from '@/config/axios'

export interface OrderSignVO {
  id: number
  orderId: number
  orderNo?: string
  outboundNo?: string
  logisticsNo?: string
  signDate?: Date
  contactName?: string
  contactMobile?: string
  deliveryAddress?: string
  signStatus: number
  signUserId?: number
  signUserName?: string
  signTime?: Date
  signImages?: string
  signRemark?: string
  createTime?: Date
  creator?: string
}

// 查询订单签收分页
export const getOrderSignPage = async (params) => {
  return await request.get({ url: `/crm/order-sign/page`, params })
}

// 查询订单签收详情
export const getOrderSign = async (id: number) => {
  return await request.get({ url: `/crm/order-sign/get?id=` + id })
}

// 新增订单签收记录
export const createOrderSign = async (data: OrderSignVO) => {
  return await request.post({ url: `/crm/order-sign/create`, data })
}

// 修改订单签收记录
export const updateOrderSign = async (data: OrderSignVO) => {
  return await request.put({ url: `/crm/order-sign/update`, data })
}

// 删除订单签收记录
export const deleteOrderSign = async (id: number) => {
  return await request.delete({ url: `/crm/order-sign/delete?id=` + id })
}

// 确认签收
export const confirmSign = async (id: number, signImages?: string, signRemark?: string) => {
  return await request.put({
    url: `/crm/order-sign/confirm`,
    params: { id, signImages, signRemark }
  })
}

// 拒收
export const rejectSign = async (id: number, signRemark?: string) => {
  return await request.put({
    url: `/crm/order-sign/reject`,
    params: { id, signRemark }
  })
}

// 获得订单的签收记录列表
export const getOrderSignListByOrderId = async (orderId: number) => {
  return await request.get({ url: `/crm/order-sign/list-by-order-id?orderId=${orderId}` })
}
