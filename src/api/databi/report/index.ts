import request from '@/config/axios'

/** 报表调度 VO */
export interface ReportScheduleVO {
  id?: number
  /** 报表名称 */
  name: string
  /** 资源类型 */
  resourceType: number
  /** 资源编号 */
  resourceId: number
  /** cron 表达式 */
  cronExpr: string
  /** 发送渠道 */
  channel: string
  /** 渠道配置 */
  channelConfig?: any
  /** 导出格式 */
  format?: string
  /** 是否启用 */
  enabled?: boolean
  /** 最后发送时间 */
  lastSendTime?: Date
  /** 创建时间 */
  createTime?: Date
}

/** 报表调度 API */
export const ReportScheduleApi = {
  /** 创建报表调度 */
  createReportSchedule: (data: ReportScheduleVO) => {
    return request.post({ url: '/databi/report/create', data })
  },

  /** 更新报表调度 */
  updateReportSchedule: (data: ReportScheduleVO) => {
    return request.put({ url: '/databi/report/update', data })
  },

  /** 删除报表调度 */
  deleteReportSchedule: (id: number) => {
    return request.delete({ url: '/databi/report/delete', params: { id } })
  },

  /** 获取报表调度分页 */
  getReportSchedulePage: (params: any) => {
    return request.get({ url: '/databi/report/page', params })
  },

  /** 发送报表 */
  sendReport: (id: number) => {
    return request.post({ url: '/databi/report/send', params: { id } })
  }
}
