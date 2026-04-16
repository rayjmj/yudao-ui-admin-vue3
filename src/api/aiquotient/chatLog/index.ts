import request from '@/config/axios'

export interface AqChatLogVO {
  id: number
  recordId: number
  chatId: number
  operation: number
  messages?: string
  reasoningContent?: string
  inputTokens?: number
  outputTokens?: number
  durationMs?: number
  isLocal: boolean
  hasError: boolean
  errorMsg?: string
  createTime: Date
}

// 操作类型枚举映射
export const OperationLabels: Record<number, string> = {
  1: '检索业务术语',
  2: '检索训练样例',
  3: '选择相关表',
  4: '构建 M-Schema',
  5: '组装 Prompt',
  6: '生成 SQL',
  7: '解析 SQL',
  8: '安全检查',
  9: '注入权限',
  10: '执行 SQL',
  11: '生成图表配置',
  12: '生成数据分析',
  13: '生成数据预测',
  14: '生成推荐问题'
}

export const AqChatLogApi = {
  /** 获得审计日志分页 */
  getChatLogPage: async (params: any) =>
    await request.get({ url: '/aiquotient/chat/log/page', params }),

  /** 获得指定记录的审计日志列表 */
  getChatLogListByRecordId: async (recordId: number) =>
    await request.get({ url: `/aiquotient/chat/log/list?recordId=${recordId}` })
}
