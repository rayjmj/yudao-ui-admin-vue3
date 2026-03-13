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

/** 工作通知分类：审批 / 打卡 / 汇报 / 会议 / 其他（全部纳入统计） */
export type NotifyCategory = 'approval' | 'attendance' | 'report' | 'meeting' | 'other'

const APPROVAL_KEYWORDS = ['bpm_', '审批', '流程']
const ATTENDANCE_KEYWORDS = ['attendance', 'clock', 'punch', '考勤', '打卡']
const REPORT_KEYWORDS = ['report', '汇报']
const MEETING_KEYWORDS = ['meeting', '会议', 'meeting_invite', 'meeting_schedule']

function matchCategory(text: string, keywords: string[]): boolean {
  if (!text) return false
  const lower = text.toLowerCase()
  return keywords.some((k) => lower.includes(k.toLowerCase()) || text.includes(k))
}

/** 根据 templateCode、templateNickname、templateContent、businessType 将站内信归类 */
export function getNotifyCategory(msg: NotifyMessageVO): NotifyCategory {
  const code = msg.templateCode ?? ''
  const nickname = msg.templateNickname ?? ''
  const content = msg.templateContent ?? ''
  const businessType = msg.businessType ?? ''
  const combined = [code, nickname, content, businessType].join(' ')
  if (matchCategory(combined, APPROVAL_KEYWORDS) || businessType === 'bpm_task') return 'approval'
  if (matchCategory(combined, ATTENDANCE_KEYWORDS)) return 'attendance'
  if (matchCategory(combined, REPORT_KEYWORDS)) return 'report'
  if (matchCategory(combined, MEETING_KEYWORDS) || businessType === 'meeting_invite') return 'meeting'
  return 'other'
}

/** 各分类的展示名称 */
export const NOTIFY_CATEGORY_LABELS: Record<NotifyCategory, string> = {
  approval: '审批',
  attendance: '打卡',
  report: '汇报',
  meeting: '会议',
  other: '其他'
}

/** 会议邀请跳转参数 */
export interface NotifyMeetingJumpParams {
  meetingId: number
}

/** 解析会议类站内信的跳转参数 */
export function parseNotifyMeetingParams(msg: NotifyMessageVO): NotifyMeetingJumpParams | null {
  if (msg.businessType === 'meeting_invite' && msg.businessId) {
    try {
      const obj = typeof msg.businessId === 'string' ? JSON.parse(msg.businessId) : msg.businessId
      if (obj?.meetingId) return { meetingId: Number(obj.meetingId) }
    } catch {
      // ignore
    }
  }
  if (msg.templateParams) {
    try {
      const params = typeof msg.templateParams === 'string' ? JSON.parse(msg.templateParams) : msg.templateParams
      if (params?.meetingId) return { meetingId: Number(params.meetingId) }
    } catch {
      // ignore
    }
  }
  return null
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
