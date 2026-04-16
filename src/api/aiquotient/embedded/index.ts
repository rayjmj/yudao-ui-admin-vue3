import request from '@/config/axios'

export interface AqEmbeddedVO {
  id?: number
  name: string
  datasourceId: number
  modelId?: number
  domains?: string
  welcomeMsg?: string
  logoUrl?: string
  themeColor?: string
  status: number
  createTime?: Date
}

export const AqEmbeddedApi = {
  getEmbeddedPage: async (params: any) =>
    await request.get({ url: '/aiquotient/embedded/page', params }),
  getEmbedded: async (id: number) =>
    await request.get({ url: `/aiquotient/embedded/get?id=${id}` }),
  getEmbeddedList: async () =>
    await request.get({ url: '/aiquotient/embedded/list' }),
  createEmbedded: async (data: AqEmbeddedVO) =>
    await request.post({ url: '/aiquotient/embedded/create', data }),
  updateEmbedded: async (data: AqEmbeddedVO) =>
    await request.put({ url: '/aiquotient/embedded/update', data }),
  deleteEmbedded: async (id: number) =>
    await request.delete({ url: `/aiquotient/embedded/delete?id=${id}` })
}
