import request from '@/config/axios'

export interface AqVariableVO {
  id?: number
  datasourceId?: number
  name: string
  type: number
  staticValue?: string
  apiUrl?: string
  apiMethod?: string
  apiHeaders?: string
  apiBody?: string
  valuePath?: string
  status: number
  createTime?: Date
}

export const AqVariableApi = {
  getVariablePage: async (params: any) =>
    await request.get({ url: '/aiquotient/variable/page', params }),
  getVariable: async (id: number) =>
    await request.get({ url: `/aiquotient/variable/get?id=${id}` }),
  createVariable: async (data: AqVariableVO) =>
    await request.post({ url: '/aiquotient/variable/create', data }),
  updateVariable: async (data: AqVariableVO) =>
    await request.put({ url: '/aiquotient/variable/update', data }),
  deleteVariable: async (id: number) =>
    await request.delete({ url: `/aiquotient/variable/delete?id=${id}` })
}
