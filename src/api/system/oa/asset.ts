import request from '@/config/axios'

export interface FixedAssetVO {
  id?: number
  assetNo?: string
  assetName: string
  category?: number
  originalValue?: number
  netValue?: number
  purchaseDate?: Date
  usefulLife?: number
  custodianId?: number
  location?: string
  status?: number
  createTime?: Date
}

export interface CertificateVO {
  id?: number
  name: string
  certNo?: string
  certType?: number
  issueDate?: Date
  expiryDate?: Date
  issueAuthority?: string
  fileUrl?: string
  custodianId?: number
  status?: number
  remindDays?: number
  createTime?: Date
}

export const FixedAssetApi = {
  getPage: (params: any) => request.get({ url: '/system/oa-fixed-asset/page', params }),
  get: (id: number) => request.get({ url: '/system/oa-fixed-asset/get', params: { id } }),
  create: (data: FixedAssetVO) => request.post({ url: '/system/oa-fixed-asset/create', data }),
  update: (data: FixedAssetVO) => request.put({ url: '/system/oa-fixed-asset/update', data }),
  delete: (id: number) => request.delete({ url: '/system/oa-fixed-asset/delete', params: { id } })
}

export const CertificateApi = {
  getPage: (params: any) => request.get({ url: '/system/oa-certificate/page', params }),
  get: (id: number) => request.get({ url: '/system/oa-certificate/get', params: { id } }),
  create: (data: CertificateVO) => request.post({ url: '/system/oa-certificate/create', data }),
  update: (data: CertificateVO) => request.put({ url: '/system/oa-certificate/update', data }),
  delete: (id: number) => request.delete({ url: '/system/oa-certificate/delete', params: { id } })
}
