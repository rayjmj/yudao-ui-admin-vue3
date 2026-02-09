import request from '@/config/axios'

// 扫码记录 VO
export interface ScanRecordVO {
  id?: number
  recordNo?: string
  recordStatus?: number
  scanTime?: string
  outboundChannel?: string
  scanDate?: string
  confirmedContent?: string
  productCategory?: string
  productId?: number
  productName?: string
  productNo?: string
  specModel?: string
  businessType?: string
  qrCode?: string
  scanType?: number
  scanQuantity?: number
  scanUserId?: number
  scanUserName?: string
  originalNo?: string
  location?: string
  remark?: string
  createTime?: string
}

// 获取扫码记录分页
export const getScanRecordPage = (params: any) => {
  return request.get({ url: '/crm/scan-record/page', params })
}

// 获取扫码记录详情
export const getScanRecord = (id: number) => {
  return request.get({ url: '/crm/scan-record/get', params: { id } })
}

// 获取产品的扫码记录列表
export const getScanRecordListByProductId = (productId: number) => {
  return request.get({ url: '/crm/scan-record/list-by-product-id', params: { productId } })
}
