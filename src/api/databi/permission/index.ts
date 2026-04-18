import request from '@/config/axios'

/** 资源权限 VO */
export interface PermissionVO {
  id?: number
  /** 资源类型 */
  resourceType: string
  /** 资源编号 */
  resourceId: number
  /** 授权类型 */
  grantType?: string
  /** 授权对象编号 */
  grantId: number
  /** 权限级别 */
  permissionLevel?: string
}

/** 行权限 VO */
export interface RowPermissionVO {
  id?: number
  /** 数据集编号 */
  datasetId: number
  /** 授权类型 */
  grantType?: string
  /** 授权对象编号 */
  grantId: number
  /** 过滤规则 */
  filterRules?: any[]
  /** 是否启用 */
  enabled?: boolean
}

/** 列权限 VO */
export interface ColumnPermissionVO {
  id?: number
  /** 数据集编号 */
  datasetId: number
  /** 授权类型 */
  grantType?: string
  /** 授权对象编号 */
  grantId: number
  /** 允许的字段列表 */
  allowedFields?: number[]
  /** 脱敏字段配置 */
  desensitizeFields?: any[]
  /** 是否启用 */
  enabled?: boolean
}

/** 数据权限 API */
export const PermissionApi = {
  /** 批量保存资源权限 */
  savePermissionBatch: (data: PermissionVO[]) => {
    return request.post({ url: '/databi/permission/save-batch', data })
  },

  /** 获取资源权限列表 */
  getPermissionList: (resourceType: number, resourceId: number) => {
    return request.get({ url: '/databi/permission/list', params: { resourceType, resourceId } })
  },

  /** 删除资源权限 */
  deletePermission: (id: number) => {
    return request.delete({ url: '/databi/permission/delete', params: { id } })
  },

  /** 批量保存行权限 */
  saveRowPermissionBatch: (data: RowPermissionVO[]) => {
    return request.post({ url: '/databi/permission/row/save-batch', data })
  },

  /** 批量保存列权限 */
  saveColumnPermissionBatch: (data: ColumnPermissionVO[]) => {
    return request.post({ url: '/databi/permission/column/save-batch', data })
  },

  /** 获取行权限列表 */
  getRowPermissionList: (datasetId: number) => {
    return request.get({ url: '/databi/permission/row/list', params: { datasetId } })
  },

  /** 获取列权限列表 */
  getColumnPermissionList: (datasetId: number) => {
    return request.get({ url: '/databi/permission/column/list', params: { datasetId } })
  }
}
