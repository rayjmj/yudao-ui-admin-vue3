import request from '@/config/axios'
import type {
  CloudFileVO,
  CloudFileUploadReqVO,
  CloudFileBatchUploadReqVO,
  CloudFileMoveReqVO,
  CloudFileRenameReqVO
} from '../types'

/**
 * 云盘文件管理 API
 */

/** 查询文件分页列表 */
export const getCloudFilePage = (params: any) => {
  return request.get({ url: '/infra/cloud/file/page', params })
}

/** 直接上传文件到云盘（上传文件并创建云盘记录） */
export const directUploadCloudFile = (data: {
  file: File
  folderId: number | null
  spaceType: number
  deptId?: number | null
  onUploadProgress?: (progressEvent: { loaded: number; total?: number }) => void
}) => {
  const formData = new FormData()
  formData.append('file', data.file)
  if (data.folderId !== null) {
    formData.append('folderId', String(data.folderId))
  }
  formData.append('spaceType', String(data.spaceType))
  if (data.deptId !== null && data.deptId !== undefined) {
    formData.append('deptId', String(data.deptId))
  }
  const opts: any = { url: '/infra/cloud/file/direct-upload', data: formData }
  if (data.onUploadProgress) {
    opts.onUploadProgress = data.onUploadProgress
  }
  return request.upload<CloudFileVO>(opts)
}

/** 查询文件详情 */
export const getCloudFile = (id: number) => {
  return request.get<CloudFileVO>({ url: '/infra/cloud/file/get?id=' + id })
}

/** 上传文件到云盘（关联已上传的文件） */
export const uploadCloudFile = (data: CloudFileUploadReqVO) => {
  return request.post<number>({ url: '/infra/cloud/file/upload', data })
}

/** 批量上传文件到云盘 */
export const batchUploadCloudFile = (data: CloudFileBatchUploadReqVO) => {
  return request.post<number[]>({ url: '/infra/cloud/file/batch-upload', data })
}

/** 获取代理下载URL（解决CDN防盗链问题） */
export const getProxyDownloadUrl = (id: number) => {
  return `${import.meta.env.VITE_BASE_URL}/infra/cloud/file/download/${id}`
}

/** 下载文件（使用代理下载） */
export const downloadCloudFile = async (id: number, fileName?: string) => {
  const url = getProxyDownloadUrl(id)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName || 'download'
  link.style.display = 'none'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

/** 批量下载文件 */
export const batchDownloadCloudFile = async (files: { id: number; name: string }[]) => {
  for (const file of files) {
    await downloadCloudFile(file.id, file.name)
    // 间隔下载避免浏览器拦截
    await new Promise(resolve => setTimeout(resolve, 300))
  }
}

/** 删除文件 */
export const deleteCloudFile = (id: number) => {
  return request.delete({ url: '/infra/cloud/file/delete?id=' + id })
}

/** 批量删除文件 */
export const batchDeleteCloudFile = (ids: number[]) => {
  return request.delete({ url: '/infra/cloud/file/batch-delete', data: { ids } })
}

/** 重命名文件 */
export const renameCloudFile = (data: CloudFileRenameReqVO) => {
  return request.put({ url: '/infra/cloud/file/rename', data })
}

/** 移动文件 */
export const moveCloudFile = (data: CloudFileMoveReqVO) => {
  return request.post({ url: '/infra/cloud/file/move', data })
}

/** 复制文件 */
export const copyCloudFile = (ids: number[], targetFolderId: number) => {
  return request.post({ url: '/infra/cloud/file/copy', data: { ids, targetFolderId } })
}

/** 恢复文件（从回收站） */
export const restoreCloudFile = (id: number) => {
  return request.put({ url: '/infra/cloud/file/restore?id=' + id })
}

/** 批量恢复文件 */
export const batchRestoreCloudFile = (ids: number[]) => {
  return request.put({ url: '/infra/cloud/file/batch-restore', data: { ids } })
}

/** 彻底删除文件 */
export const permanentDeleteCloudFile = (id: number) => {
  return request.delete({ url: '/infra/cloud/file/permanent-delete?id=' + id })
}

/** 批量彻底删除文件 */
export const batchPermanentDeleteCloudFile = (ids: number[]) => {
  return request.delete({ url: '/infra/cloud/file/batch-permanent-delete', data: { ids } })
}

/** 获取文件预览URL */
export const getCloudFilePreviewUrl = (id: number) => {
  // 复用下载URL作为预览URL
  return request.get<string>({ url: '/infra/cloud/file/download-url?id=' + id })
}

/** 搜索文件 */
export const searchCloudFile = (params: {
  keyword: string
  spaceType: number
  deptId?: number
}) => {
  return request.get<CloudFileVO[]>({ url: '/infra/cloud/file/search', params })
}
