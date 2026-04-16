import request from '@/config/axios'
import { fetchEventSource } from '@microsoft/fetch-event-source'
import { getAccessToken } from '@/utils/auth'
import { config } from '@/config/axios/config'

export interface AqChatVO {
  id: number
  userId: number
  datasourceId?: number
  modelId?: number
  title?: string
  titleGenerated: boolean
  origin: number
  pinned?: boolean
  createTime: Date
}

export interface AqChatRecordVO {
  id: number
  chatId: number
  question: string
  sqlAnswer?: string
  sqlText?: string
  sqlData?: string
  chartAnswer?: string
  chartConfig?: string
  analysis?: string
  predict?: string
  predictData?: string
  recommendedQuestions?: string
  reasoningContent?: string
  errorMsg?: string
  finished: boolean
  datasourceId?: number
  createTime: Date
}

export const AqChatApi = {
  // 会话管理
  createChat: async (data: any) =>
    await request.post({ url: '/aiquotient/chat/create', data }),
  renameChat: async (data: any) =>
    await request.put({ url: '/aiquotient/chat/rename', data }),
  pinChat: async (data: { id: number; pinned: boolean }) =>
    await request.put({ url: '/aiquotient/chat/pin', data }),
  deleteChat: async (id: number) =>
    await request.delete({ url: `/aiquotient/chat/delete?id=${id}` }),
  getChatList: async (params?: any) =>
    await request.get({ url: '/aiquotient/chat/list', params }),
  getChat: async (id: number) =>
    await request.get({ url: `/aiquotient/chat/get?id=${id}` }),

  // 问答记录
  getChatRecordList: async (chatId: number) =>
    await request.get({ url: `/aiquotient/chat/record/list?chatId=${chatId}` }),
  getChatRecordPage: async (params: any) =>
    await request.get({ url: '/aiquotient/chat/record/page', params }),

  feedbackRecord: async (id: number, feedback: number) =>
    await request.put({ url: `/aiquotient/chat/record/feedback?id=${id}&feedback=${feedback}` }),
  exportRecordData: async (id: number) =>
    await request.get({ url: `/aiquotient/chat/record/export?id=${id}` }),

  // SSE 流式问答
  streamQuestion: async (
    chatId: number,
    question: string,
    ctrl: AbortController,
    onMessage: (ev: any) => void,
    onError: (err: any) => any,
    onClose: () => void,
    datasourceId?: number,
    modelId?: number
  ) => {
    const token = getAccessToken()
    return fetchEventSource(`${config.base_url}/aiquotient/chat/message/stream`, {
      method: 'post',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      openWhenHidden: true,
      body: JSON.stringify({ chatId, question, datasourceId, modelId }),
      onmessage: onMessage,
      onerror: onError,
      onclose: onClose,
      signal: ctrl.signal
    })
  }
}
