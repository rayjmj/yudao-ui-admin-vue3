import request from '@/config/axios'

export interface ElectronicSignRecordVO {
  id: number
  bizType: string
  bizId: number
  provider: string
  flowId: string
  documentUrl: string
  signedUrl: string
  signers: string
  status: number
  completeTime: Date
  createTime: Date
}

export const ElectronicSignRecordApi = {
  getPage: async (params: any) => {
    return await request.get({ url: '/system/electronic-sign-record/page', params })
  },
  get: async (id: number) => {
    return await request.get({ url: '/system/electronic-sign-record/get?id=' + id })
  },
  getByBiz: async (bizType: string, bizId: number) => {
    return await request.get({ url: '/system/electronic-sign-record/get-by-biz', params: { bizType, bizId } })
  },
  create: async (data: ElectronicSignRecordVO) => {
    return await request.post({ url: '/system/electronic-sign-record/create', data })
  },
  update: async (data: ElectronicSignRecordVO) => {
    return await request.put({ url: '/system/electronic-sign-record/update', data })
  },
  delete: async (id: number) => {
    return await request.delete({ url: '/system/electronic-sign-record/delete?id=' + id })
  },
  sign: async (id: number) => {
    return await request.put({ url: '/system/electronic-sign-record/sign', params: { id, userId: 0 } })
  },
  complete: async (id: number, signedUrl?: string) => {
    return await request.put({ url: '/system/electronic-sign-record/complete', params: { id, signedUrl } })
  },
  cancel: async (id: number) => {
    return await request.put({ url: '/system/electronic-sign-record/cancel?id=' + id })
  },
  createFlow: async (bizType: string, bizId: number, documentUrl: string) => {
    return await request.post({ url: '/system/electronic-sign-record/create-flow', params: { bizType, bizId, documentUrl } })
  }
}
