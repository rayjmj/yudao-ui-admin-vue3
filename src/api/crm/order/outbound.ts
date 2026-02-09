import request from '@/config/axios'

// 采购出库 VO
export interface PurchaseOutboundVO {
  id?: number
  outboundNo?: string
  orderId?: number
  orderNo?: string
  channelId?: number
  channelName?: string
  outboundSource?: string
  outboundType?: number
  outboundDate?: string
  productId?: number
  productName?: string
  productNo?: string
  specModel?: string
  totalQuantity?: number
  productUnit?: string
  stockQuantity?: number
  status?: number
  remark?: string
  createTime?: string
}

// 获取采购出库分页
export const getPurchaseOutboundPage = (params: any) => {
  return request.get({ url: '/crm/purchase-outbound/page', params })
}

// 获取采购出库详情
export const getPurchaseOutbound = (id: number) => {
  return request.get({ url: '/crm/purchase-outbound/get', params: { id } })
}

// 获取订单的出库记录列表
export const getPurchaseOutboundListByOrderId = (orderId: number) => {
  return request.get({ url: '/crm/purchase-outbound/list-by-order-id', params: { orderId } })
}
