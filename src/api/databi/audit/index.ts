import request from '@/config/axios'

/** 审计日志 VO */
export interface AuditLogVO {
  id?: number
  /** 用户编号 */
  userId: number
  /** 用户昵称 */
  userNickname?: string
  /** 资源类型 */
  resourceType?: string
  /** 资源编号 */
  resourceId?: number
  /** 资源名称 */
  resourceName?: string
  /** 操作类型 */
  action?: string
  /** 操作详情 */
  detail?: any
  /** IP 地址 */
  ip?: string
  /** 用户代理 */
  userAgent?: string
  /** 创建时间 */
  createTime?: Date
}

/** 审计日志 API */
export const AuditApi = {
  /** 获取审计日志分页 */
  getAuditLogPage: (params: any) => {
    return request.get({ url: '/databi/audit/page', params })
  },

  /** 导出审计日志 */
  exportAuditLog: (params: any) => {
    return request.get({ url: '/databi/audit/export', params, responseType: 'blob' })
  }
}
