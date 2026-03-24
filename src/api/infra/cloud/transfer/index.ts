import request from '@/config/axios'

/** 传输记录 VO */
export interface CloudTransferRecordVO {
  id: number
  type: number // 1-下载 2-上传
  fileId?: number
  fileName: string
  fileSize?: number
  status: number // 1-进行中 2-成功 3-失败
  errorMsg?: string
  createTime: string
}

/** 创建传输记录 */
export const createTransferRecord = (data: {
  type: number
  fileId?: number
  fileName: string
  fileSize?: number
  status: number
  errorMsg?: string
}) => {
  return request.post<number>({ url: '/infra/cloud/transfer-record/create', data })
}

/** 获取当前用户的传输记录分页 */
export const getTransferRecordMyPage = (params: {
  pageNo: number
  pageSize: number
  type?: number
  status?: number
  fileName?: string
}) => {
  return request.get({ url: '/infra/cloud/transfer-record/my-page', params })
}

/** 清空当前用户的传输记录 */
export const clearTransferRecords = (type?: number) => {
  return request.delete({ url: '/infra/cloud/transfer-record/clear', params: { type } })
}

/** 删除指定传输记录 */
export const deleteTransferRecords = (ids: number[]) => {
  return request.delete({ url: '/infra/cloud/transfer-record/delete', params: { ids: ids.join(',') } })
}
