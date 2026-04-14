import { fetchEventSource } from '@microsoft/fetch-event-source'

import { getAccessToken } from '@/utils/auth'
import { config } from '@/config/axios/config'
import request from '@/config/axios'

/** 合同审查报告 VO */
export interface ContractReviewVO {
  id: number
  contractId?: number // 关联的 CRM 合同 ID（独立审查时为空）
  fileUrl: string // 上传的合同文档 URL
  fileName: string
  status: number // 0=审查中, 1=已完成, 2=失败
  reviewContent: string // Markdown 格式的审查报告全文
  overallScore?: number // 综合评分 0-100
  createTime: string
}

/** 合同 AI 审查 API */
export const ContractAiApi = {
  /**
   * 上传合同文档并启动流式审查（SSE）
   * @param data FormData 包含: file(合同文件), contractId?(可选), knowledgeId?(可选)
   */
  reviewStream: ({
    data,
    onClose,
    onMessage,
    onError,
    ctrl
  }: {
    data: FormData
    onMessage?: (res: any) => void
    onError?: (...args: any[]) => void
    onClose?: (...args: any[]) => void
    ctrl: AbortController
  }) => {
    const token = getAccessToken()
    return fetchEventSource(`${config.base_url}/crm/contract/ai/review-stream`, {
      method: 'post',
      headers: {
        Authorization: `Bearer ${token}`
        // 不设 Content-Type，浏览器自动设置 multipart boundary
      },
      openWhenHidden: true,
      body: data, // FormData 直接作为 body
      onmessage: onMessage,
      onerror: onError,
      onclose: onClose,
      signal: ctrl.signal
    })
  },

  /** 获取合同的历史审查记录 */
  getReviewHistory: (contractId: number) => {
    return request.get<ContractReviewVO[]>({
      url: '/crm/contract/ai/review-history',
      params: { contractId }
    })
  },

  /** 获取单条审查详情 */
  getReviewDetail: (id: number) => {
    return request.get<ContractReviewVO>({
      url: '/crm/contract/ai/review-detail',
      params: { id }
    })
  },

  /** 获取当前用户的审查历史（独立审查页面用） */
  getMyReviewHistory: () => {
    return request.get<ContractReviewVO[]>({
      url: '/crm/contract/ai/my-review-history'
    })
  }
}
