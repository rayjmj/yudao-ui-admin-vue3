import request from '@/config/axios'
import qs from 'qs'

export interface NotifyMessageVO {
  id: number
  userId: number
  userType: number
  templateId: number
  templateCode: string
  templateNickname: string
  templateContent: string
  templateType: number
  templateParams: string
  readStatus: boolean
  readTime: Date
  createTime: Date
  /** 业务类型，如 bpm_task；后端可选 */
  businessType?: string
  /** 业务主键，如流程实例 ID；后端可选 */
  businessId?: string
}

/** 从站内信解析出的审批跳转参数（来自 templateParams 或 businessId） */
export interface NotifyBpmJumpParams {
  processInstanceId: string
  taskId?: string
  activityId?: string
}

/** 判断是否为审批类站内信，并解析跳转参数 */
export function parseNotifyBpmParams(msg: NotifyMessageVO): NotifyBpmJumpParams | null {
  if (msg.businessType === 'bpm_task' && msg.businessId) {
    try {
      const obj = typeof msg.businessId === 'string' ? JSON.parse(msg.businessId) : msg.businessId
      if (obj?.processInstanceId) {
        return {
          processInstanceId: obj.processInstanceId,
          taskId: obj.taskId,
          activityId: obj.activityId
        }
      }
    } catch {
      // ignore
    }
  }
  if (msg.templateCode?.startsWith('bpm_') && msg.templateParams) {
    try {
      const params = typeof msg.templateParams === 'string' ? JSON.parse(msg.templateParams) : msg.templateParams
      if (params?.processInstanceId) {
        return {
          processInstanceId: params.processInstanceId,
          taskId: params.taskId,
          activityId: params.activityId
        }
      }
    } catch {
      // ignore
    }
  }
  return null
}

// 查询站内信消息列表
export const getNotifyMessagePage = async (params: PageParam) => {
  return await request.get({ url: '/system/notify-message/page', params })
}

// 获得我的站内信分页
export const getMyNotifyMessagePage = async (params: PageParam) => {
  return await request.get({ url: '/system/notify-message/my-page', params })
}

// 批量标记已读
export const updateNotifyMessageRead = async (ids) => {
  return await request.put({
    url: '/system/notify-message/update-read?' + qs.stringify({ ids: ids }, { indices: false })
  })
}

// 标记所有站内信为已读
export const updateAllNotifyMessageRead = async () => {
  return await request.put({ url: '/system/notify-message/update-all-read' })
}

// 获取当前用户的最新站内信列表
export const getUnreadNotifyMessageList = async () => {
  return await request.get({ url: '/system/notify-message/get-unread-list' })
}

// 获得当前用户的未读站内信数量
export const getUnreadNotifyMessageCount = async () => {
  return await request.get({ url: '/system/notify-message/get-unread-count' })
}
