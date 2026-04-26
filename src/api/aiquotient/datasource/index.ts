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

export interface AqTableVO {
  id: number
  datasourceId: number
  tableName: string
  tableComment?: string
  customComment?: string
  checked: boolean
}

export interface AqFieldVO {
  id: number
  tableId: number
  datasourceId: number
  fieldName: string
  fieldType: string
  fieldComment?: string
  customComment?: string
  checked: boolean
  enumValues?: string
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
    await request.post({ url: `/aiquotient/datasource/sync-schema?id=${id}` }),

  // ===== 表结构管理 =====
  getTableList: async (datasourceId: number): Promise<AqTableVO[]> =>
    await request.get({ url: `/aiquotient/datasource/tables?datasourceId=${datasourceId}` }),
  getFieldList: async (tableId: number): Promise<AqFieldVO[]> =>
    await request.get({ url: `/aiquotient/datasource/fields?tableId=${tableId}` }),
  updateTableChecked: async (data: { datasourceId: number; tables: { id: number; checked: boolean }[] }) =>
    await request.put({ url: '/aiquotient/datasource/table/update-checked', data }),
  updateFieldChecked: async (id: number, checked: boolean) =>
    await request.put({ url: `/aiquotient/datasource/field/update-checked?id=${id}&checked=${checked}` }),
  updateFieldEnumValues: async (id: number, enumValues: string) =>
    await request.put({ url: `/aiquotient/datasource/field/update-enum-values?id=${id}&enumValues=${encodeURIComponent(enumValues)}` }),
  updateComment: async (data: { id: number; type: 'table' | 'field'; customComment: string }) =>
    await request.put({ url: '/aiquotient/datasource/update-comment', data }),

  // ===== 访问控制 =====
  getDatasourceAccess: async (datasourceId: number) =>
    await request.get({ url: `/aiquotient/datasource/access/get?datasourceId=${datasourceId}` }),
  saveDatasourceAccess: async (data: { datasourceId: number; subjectType: number; subjectIds: number[] }) =>
    await request.post({ url: '/aiquotient/datasource/access/save', data }),
  getMyDatasourceList: async (): Promise<AqDatasourceVO[]> =>
    await request.get({ url: '/aiquotient/datasource/my-list' })
}
