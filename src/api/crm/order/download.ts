import request from '@/config/axios'

// 下载文件 VO
export interface DownloadFileVO {
  id?: number
  fileName?: string
  fileType?: string
  fileSize?: number
  fileUrl?: string
  fileCategory?: number
  relationId?: number
  relationType?: string
  downloadCount?: number
  status?: number
  expireTime?: string
  createTime?: string
}

// 获取下载文件分页
export const getDownloadFilePage = (params: any) => {
  return request.get({ url: '/crm/download-file/page', params })
}

// 获取下载文件详情
export const getDownloadFile = (id: number) => {
  return request.get({ url: '/crm/download-file/get', params: { id } })
}

// 增加下载次数
export const incrementDownloadCount = (id: number) => {
  return request.put({ url: '/crm/download-file/increment-download-count', params: { id } })
}
