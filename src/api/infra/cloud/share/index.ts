import request from '@/config/axios'
import type {
  CloudShareVO,
  CloudShareCreateReqVO,
  CloudShareAccessReqVO,
  CloudShareAccessRespVO
} from '../types'

/**
 * 云盘分享管理 API
 */

/** 查询分享分页列表（我创建的） */
export const getCloudSharePage = (params: any) => {
  return request.get({ url: '/infra/cloud/share/page', params })
}

/** 查询收到的分享列表 */
export const getCloudShareReceivedPage = (params: any) => {
  return request.get({ url: '/infra/cloud/share/received-page', params })
}

/** 查询分享详情 */
export const getCloudShare = (id: number) => {
  return request.get<CloudShareVO>({ url: '/infra/cloud/share/get?id=' + id })
}

/** 创建分享 */
export const createCloudShare = (data: CloudShareCreateReqVO) => {
  return request.post<CloudShareVO>({ url: '/infra/cloud/share/create', data })
}

/** 取消分享 */
export const cancelCloudShare = (id: number) => {
  return request.put({ url: '/infra/cloud/share/cancel?id=' + id })
}

/** 批量取消分享 */
export const batchCancelCloudShare = (ids: number[]) => {
  return request.put({ url: '/infra/cloud/share/batch-cancel', data: { ids } })
}

/** 通过分享码访问 */
export const accessCloudShare = (data: CloudShareAccessReqVO) => {
  return request.post<CloudShareAccessRespVO>({ url: '/infra/cloud/share/access', data })
}

/** 下载分享的文件 */
export const downloadCloudShareFile = (shareCode: string, fileId?: number) => {
  return request.download({
    url: '/infra/cloud/share/download',
    params: { shareCode, fileId }
  })
}

/** 更新分享设置 */
export const updateCloudShare = (data: {
  id: number
  password?: string | null
  expireTime?: Date | null
  maxDownloadCount?: number | null
}) => {
  return request.put({ url: '/infra/cloud/share/update', data })
}

/** 刷新分享链接（生成新的分享码） */
export const refreshCloudShareCode = (id: number) => {
  return request.put<CloudShareVO>({ url: '/infra/cloud/share/refresh-code?id=' + id })
}

/** 根据分享码获取分享信息（不验证密码） */
export const getShareByCode = (code: string) => {
  return request.get<CloudShareVO>({ url: '/infra/cloud/share/by-code', params: { code } })
}

/** 获取分享文件下载URL */
export const getShareDownloadUrl = (shareCode: string, fileId?: number) => {
  return request.get<string>({ url: '/infra/cloud/share/download', params: { shareCode, fileId } })
}

/** 获取代理下载URL（解决CDN防盗链问题） */
export const getShareProxyDownloadUrl = (shareCode: string, fileId?: number) => {
  const params = new URLSearchParams({ shareCode })
  if (fileId) {
    params.append('fileId', String(fileId))
  }
  return `${import.meta.env.VITE_BASE_URL}${import.meta.env.VITE_API_URL}/infra/cloud/share/proxy-download?${params.toString()}`
}

/** 记录分享下载 */
export const recordShareDownload = (id: number) => {
  return request.post({ url: '/infra/cloud/share/record-download', params: { id } })
}

/** 获取分享链接 */
export const getCloudShareLink = (shareCode: string) => {
  // 返回完整的分享链接
  return `${window.location.origin}/cloud/share/${shareCode}`
}
