import request from '@/config/axios'

export interface AqDatasourceVO {
  id?: number
  name: string
  description?: string
  type: string
  host: string
  port: number
  dbName: string
  schemaName?: string
  username: string
  password: string
  extraParams?: string
  dbVersion?: string
  status: number
  tableCount?: number
  createTime?: Date
}

export const AqDatasourceApi = {
  getDatasourcePage: async (params: any) =>
    await request.get({ url: '/aiquotient/datasource/page', params }),
  getDatasource: async (id: number) =>
    await request.get({ url: `/aiquotient/datasource/get?id=${id}` }),
  getDatasourceList: async () =>
    await request.get({ url: '/aiquotient/datasource/list' }),
  createDatasource: async (data: AqDatasourceVO) =>
    await request.post({ url: '/aiquotient/datasource/create', data }),
  updateDatasource: async (data: AqDatasourceVO) =>
    await request.put({ url: '/aiquotient/datasource/update', data }),
  deleteDatasource: async (id: number) =>
    await request.delete({ url: `/aiquotient/datasource/delete?id=${id}` }),
  testConnection: async (id: number) =>
    await request.post({ url: `/aiquotient/datasource/test-connection?id=${id}` }),
  syncSchema: async (id: number) =>
    await request.post({ url: `/aiquotient/datasource/sync-schema?id=${id}` })
}
