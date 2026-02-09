import request from '@/config/axios'

// 渠道库存 VO
export interface ChannelStockVO {
  id?: number
  channelId?: number
  channelName?: string
  productId?: number
  productName?: string
  productNo?: string
  specType?: string
  batchNo?: string
  baseUnit?: string
  stockQuantity?: number
  availableQuantity?: number
  lockedQuantity?: number
  productionDate?: string
  expiryDate?: string
  warehouseLocation?: string
  createTime?: string
}

// 获取渠道库存分页
export const getChannelStockPage = (params: any) => {
  return request.get({ url: '/crm/channel-stock/page', params })
}

// 获取渠道库存详情
export const getChannelStock = (id: number) => {
  return request.get({ url: '/crm/channel-stock/get', params: { id } })
}

// 获取渠道的库存列表
export const getChannelStockListByChannelId = (channelId: number) => {
  return request.get({ url: '/crm/channel-stock/list-by-channel-id', params: { channelId } })
}
