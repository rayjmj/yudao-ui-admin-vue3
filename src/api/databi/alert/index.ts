import request from '@/config/axios'

/** 告警规则 VO */
export interface AlertRuleVO {
  id?: number
  /** 规则名称 */
  name: string
  /** 数据集编号 */
  datasetId: number
  /** 指标字段编号 */
  metricFieldId: number
  /** 聚合方式 */
  aggregation: string
  /** 条件操作符 */
  conditionOp: string
  /** 阈值 */
  threshold: number
  /** 检查 cron 表达式 */
  checkCron: string
  /** 通知渠道 */
  notifyChannel: string
  /** 通知配置 */
  notifyConfig?: any
  /** 冷却时间（分钟） */
  cooldownMinutes?: number
  /** 是否启用 */
  enabled?: boolean
  /** 最后触发时间 */
  lastTriggerTime?: Date
  /** 创建时间 */
  createTime?: Date
}

/** 告警日志 VO */
export interface AlertLogVO {
  id?: number
  /** 规则编号 */
  ruleId: number
  /** 触发值 */
  triggerValue: number
  /** 阈值 */
  threshold: number
  /** 通知结果 */
  notifyResult: number
  /** 通知消息 */
  notifyMessage?: string
  /** 创建时间 */
  createTime?: Date
}

/** 数据告警 API */
export const AlertApi = {
  /** 创建告警规则 */
  createAlertRule: (data: AlertRuleVO) => {
    return request.post({ url: '/databi/alert/create', data })
  },

  /** 更新告警规则 */
  updateAlertRule: (data: AlertRuleVO) => {
    return request.put({ url: '/databi/alert/update', data })
  },

  /** 删除告警规则 */
  deleteAlertRule: (id: number) => {
    return request.delete({ url: '/databi/alert/delete', params: { id } })
  },

  /** 获取告警规则详情 */
  getAlertRule: (id: number) => {
    return request.get({ url: '/databi/alert/get', params: { id } })
  },

  /** 获取告警规则分页 */
  getAlertRulePage: (params: any) => {
    return request.get({ url: '/databi/alert/page', params })
  },

  /** 测试告警规则 */
  testAlertRule: (id: number) => {
    return request.post({ url: '/databi/alert/test', params: { id } })
  },

  /** 获取告警日志分页 */
  getAlertLogPage: (params: any) => {
    return request.get({ url: '/databi/alert/log/page', params })
  }
}
