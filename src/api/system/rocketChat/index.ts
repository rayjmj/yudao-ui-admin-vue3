import request from '@/config/axios'

/** 获取 RC Token 的返回（与后端 RocketChatTokenRespVO 一致） */
export interface RocketChatTokenVO {
  authToken: string
  userId: string
  serverUrl: string
}

/** 代理请求 RC API 的参数 */
export interface RocketChatProxyReq {
  path: string
  method: string
  params?: Record<string, unknown>
}

/** 创建 DM 私聊的返回 */
export interface RocketChatDmVO {
  roomId: string
  displayName: string
}

/** 获取当前用户的 Rocket.Chat 登录 Token */
export const getRocketChatToken = () => {
  return request.get<RocketChatTokenVO>({ url: '/system/rocket-chat/token' })
}

/** 代理请求 Rocket.Chat API（免 CORS） */
export const rocketChatProxy = (data: RocketChatProxyReq) => {
  return request.post<Record<string, unknown>>({ url: '/system/rocket-chat/proxy', data })
}

/** 发起私聊（自动为双方创建 RC 账号） */
export const createRocketChatDm = (targetUserId: number) => {
  return request.post<RocketChatDmVO>({ url: '/system/rocket-chat/create-dm', params: { targetUserId } })
}

/** 上传文件到 RC 房间 */
export const uploadRocketChatFile = (roomId: string, file: File, description?: string) => {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('roomId', roomId)
  if (description) formData.append('description', description)
  return request.post<Record<string, unknown>>({
    url: '/system/rocket-chat/upload',
    data: formData,
    headersType: 'multipart/form-data'
  })
}
