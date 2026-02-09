import request from '@/config/axios'

// 渠道入库 VO
export interface ChannelInboundVO {
  id?: number
  inboundNo?: string
  externalChannel?: string
  channelId?: number
  channelName?: string
  inboundType?: number
  inboundDirection?: string
  inboundDate?: string
  productId?: number
  productName?: string
  productNo?: string
  specModel?: string
  totalQuantity?: number
  productUnit?: string
  outboundNo?: string
  status?: number
  remark?: string
  createTime?: string
}

// 获取渠道入库分页
export const getChannelInboundPage = (params: any) => {
  return request.get({ url: '/crm/channel-inbound/page', params })
}

// 获取渠道入库详情
export const getChannelInbound = (id: number) => {
  return request.get({ url: '/crm/channel-inbound/get', params: { id } })
}

// 获取渠道的入库记录列表
export const getChannelInboundListByChannelId = (channelId: number) => {
  return request.get({ url: '/crm/channel-inbound/list-by-channel-id', params: { channelId } })
}
