import request from '@/config/axios'

export interface DatasourceVO {
  id?: number
  name: string
  type: string
  host: string
  port: number
  dbName: string
  username?: string
  password?: string
  extraParams?: string
  sshEnabled?: boolean
  sshHost?: string
  sshPort?: number
  sshUsername?: string
  sshPassword?: string
  sshKey?: string
  poolMin?: number
  poolMax?: number
  status?: number
  lastSyncTime?: Date
  description?: string
  createTime?: Date
}

export interface TableMetaVO {
  id: number
  datasourceId: number
  tableName: string
  tableComment?: string
}

export interface FieldMetaVO {
  id: number
  datasourceId: number
  tableMetaId: number
  fieldName: string
  fieldType: string
  fieldComment?: string
  isPrimaryKey: boolean
  nullable: boolean
  ordinalPosition: number
}

// 数据源管理 API
export const DatasourceApi = {
  // 创建数据源
  createDatasource: (data: DatasourceVO) => {
    return request.post({ url: '/databi/datasource/create', data })
  },
  // 更新数据源
  updateDatasource: (data: DatasourceVO) => {
    return request.put({ url: '/databi/datasource/update', data })
  },
  // 删除数据源
  deleteDatasource: (id: number) => {
    return request.delete({ url: '/databi/datasource/delete?id=' + id })
  },
  // 获取数据源详情
  getDatasource: (id: number) => {
    return request.get({ url: '/databi/datasource/get?id=' + id })
  },
  // 分页查询
  getDatasourcePage: (params: any) => {
    return request.get({ url: '/databi/datasource/page', params })
  },
  // 获取数据源列表（不分页）
  getDatasourceList: () => {
    return request.get({ url: '/databi/datasource/list' })
  },
  // 测试连接 — 后端接收 @RequestParam("id")
  testConnection: (id: number) => {
    return request.post({ url: '/databi/datasource/test-connection?id=' + id })
  },
  // 同步表结构
  syncSchema: (id: number) => {
    return request.post({ url: '/databi/datasource/sync-schema?id=' + id })
  },
  // 获取数据源下的表列表 — 后端接收 @RequestParam("id")
  getTables: (id: number) => {
    return request.get({ url: '/databi/datasource/tables?id=' + id })
  },
  // 获取表的字段列表
  getFields: (id: number, tableName: string) => {
    return request.get({ url: '/databi/datasource/fields', params: { id, tableName } })
  }
}
