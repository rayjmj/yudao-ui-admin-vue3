import request from '@/config/axios'

export interface SealVO {
  id?: number
  userId?: number
  sealType?: number
  usePurpose?: string
  documentName?: string
  copies?: number
  status?: number
  createTime?: Date
}

export const SealApi = {
  getPage: (params: any) => request.get({ url: '/bpm/oa/seal/page', params }),
  get: (id: number) => request.get({ url: '/bpm/oa/seal/get', params: { id } }),
  create: (data: SealVO) => request.post({ url: '/bpm/oa/seal/create', data }),
  update: (data: SealVO) => request.put({ url: '/bpm/oa/seal/update', data }),
  delete: (id: number) => request.delete({ url: '/bpm/oa/seal/delete', params: { id } }),
  submit: (id: number) => request.put({ url: '/bpm/oa/seal/submit', params: { id } })
}
