import request from '@/config/axios'

export interface OnlineMeetingVO {
  id?: number
  title: string
  description?: string
  organizerId?: number
  organizerName?: string
  startTime: string
  endTime: string
  status?: string
  roomName?: string
  imConversationId?: number
  isRecurring?: boolean
  recurrenceRule?: string
  extra?: string
  createTime?: string
  participants?: OnlineMeetingParticipantVO[]
}

export interface OnlineMeetingParticipantVO {
  id?: number
  userId: number
  userName?: string
  avatar?: string
  role: string
  inviteStatus?: string
  joinStatus?: string
  languagePref?: string
}

export interface OnlineMeetingTokenVO {
  meetingId: number
  roomName: string
  token: string
  serverUrl: string
}

export interface OnlineMeetingSummaryVO {
  id?: number
  meetingId: number
  language: string
  summary: string
  decisions?: string
  actionItems?: string
  generatedBy?: string
  generatedAt?: string
}

export interface OnlineMeetingTranscriptionVO {
  id?: number
  meetingId: number
  speakerId?: number
  speakerName?: string
  language?: string
  startTime: string
  endTime: string
  textOriginal: string
  textMainLang?: string
  segmentIndex: number
}

export const OnlineMeetingApi = {
  create: async (data: OnlineMeetingVO) => {
    return await request.post({ url: '/system/meeting/create', data })
  },

  update: async (data: OnlineMeetingVO) => {
    return await request.put({ url: '/system/meeting/update', data })
  },

  cancel: async (id: number) => {
    return await request.post({ url: '/system/meeting/cancel?id=' + id })
  },

  get: async (id: number) => {
    return await request.get({ url: '/system/meeting/get?id=' + id })
  },

  getMy: async (params?: { status?: string; from?: string; to?: string }) => {
    return await request.get({ url: '/system/meeting/my', params })
  },

  getByConversation: async (conversationId: number) => {
    return await request.get({
      url: '/system/meeting/by-conversation?conversationId=' + conversationId
    })
  },

  getToken: async (id: number, data?: { languagePref?: string }) => {
    return await request.post({ url: '/system/meeting/token?id=' + id, data: data || {} })
  },

  leave: async (id: number) => {
    return await request.post({ url: '/system/meeting/leave?id=' + id })
  },

  getTranscriptions: async (id: number, language?: string) => {
    return await request.get({ url: '/system/meeting/transcriptions', params: { id, language } })
  },

  generateSummary: async (id: number, language?: string) => {
    return await request.post({
      url:
        '/system/meeting/summary/generate?id=' + id + (language ? '&language=' + language : '')
    })
  },

  getSummaries: async (id: number, language?: string) => {
    return await request.get({ url: '/system/meeting/summary', params: { id, language } })
  },

  muteParticipant: async (meetingId: number, participantIdentity: string) => {
    return await request.post({
      url: '/system/meeting/mute-participant',
      data: { meetingId, participantIdentity }
    })
  },

  removeParticipant: async (meetingId: number, participantIdentity: string) => {
    return await request.post({
      url: '/system/meeting/remove-participant',
      data: { meetingId, participantIdentity }
    })
  },

  startRecording: async (meetingId: number) => {
    return await request.post({ url: '/system/meeting/recording/start?id=' + meetingId })
  },

  stopRecording: async (meetingId: number, egressId: string) => {
    return await request.post({
      url: '/system/meeting/recording/stop?id=' + meetingId,
      data: { egressId }
    })
  },

  getRecordingStatus: async (meetingId: number) => {
    return await request.get({ url: '/system/meeting/recording/status', params: { id: meetingId } })
  },

  getRecordings: async (meetingId: number) => {
    const res = await request.get({ url: '/system/meeting/recordings', params: { id: meetingId } })
    const list = Array.isArray(res) ? res : (res as { list?: unknown[] })?.list ?? []
    return Array.isArray(list) ? list : []
  },

  uploadChatFile: async (meetingId: number, file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('meetingId', String(meetingId))
    const res = await request.upload({
      url: '/system/meeting/chat/upload',
      data: formData
    })
    const data = (res as any)?.data ?? res
    return data as { url: string; name: string; size?: number; mimeType?: string }
  },

  sendChatMessage: async (
    meetingId: number,
    content: string,
    options?: {
      msgType?: string
      targetUserId?: number
      attachmentUrl?: string
      attachmentName?: string
      attachmentSize?: number
      attachmentMime?: string
    }
  ) => {
    return await request.post({
      url: '/system/meeting/chat/send',
      data: {
        meetingId,
        content,
        msgType: options?.msgType ?? 'TEXT',
        targetUserId: options?.targetUserId,
        attachmentUrl: options?.attachmentUrl,
        attachmentName: options?.attachmentName,
        attachmentSize: options?.attachmentSize,
        attachmentMime: options?.attachmentMime
      }
    })
  },

  getChatMessages: async (meetingId: number, afterId?: number, limit?: number) => {
    const params: Record<string, number> = { id: meetingId }
    if (afterId != null) params.afterId = afterId
    if (limit != null) params.limit = limit
    const res = await request.get({ url: '/system/meeting/chat/list', params })
    return Array.isArray(res) ? res : []
  },

  inviteParticipants: async (meetingId: number, userIds: number[]) => {
    return await request.post({
      url: '/system/meeting/invite',
      data: { meetingId, userIds }
    })
  }
}
