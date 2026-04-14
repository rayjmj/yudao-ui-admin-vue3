import { fetchEventSource } from '@microsoft/fetch-event-source'

import { getAccessToken } from '@/utils/auth'
import { config } from '@/config/axios/config'
import request from '@/config/axios'

/** 审批辅助分析请求参数 */
export interface BpmAiAnalysisReq {
  processInstanceId: string // 流程实例 ID
  taskId: string // 当前任务 ID
  formData: Record<string, any> // 表单数据
}

/** BPM AI 审批辅助 API */
export const BpmAiApi = {
  /**
   * 流式分析审批任务（SSE）
   * 复用 AI Write 的流式模式，返回 Markdown 格式的分析结果
   */
  analyzeStream: ({
    data,
    onClose,
    onMessage,
    onError,
    ctrl
  }: {
    data: BpmAiAnalysisReq
    onMessage?: (res: any) => void
    onError?: (...args: any[]) => void
    onClose?: (...args: any[]) => void
    ctrl: AbortController
  }) => {
    const token = getAccessToken()
    return fetchEventSource(`${config.base_url}/bpm/ai/analyze-stream`, {
      method: 'post',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      openWhenHidden: true,
      body: JSON.stringify(data),
      onmessage: onMessage,
      onerror: onError,
      onclose: onClose,
      signal: ctrl.signal
    })
  },

  /** 非流式分析（备用方案） */
  analyze: (data: BpmAiAnalysisReq) => {
    return request.post({ url: '/bpm/ai/analyze', data })
  }
}
