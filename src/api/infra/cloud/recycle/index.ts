import request from '@/config/axios'
import type { CloudRecycleRestoreReqVO } from '../types'

/**
 * 云盘回收站 API
 */

/** 查询回收站列表 */
export const getCloudRecycleList = (params: any) => {
  return request.get({ url: '/infra/cloud/recycle/list', params })
}

/** 恢复文件/文件夹 */
export const restoreCloudRecycleItem = (data: CloudRecycleRestoreReqVO) => {
  return request.put({ url: '/infra/cloud/recycle/restore', data })
}

/** 彻底删除 */
export const permanentDeleteCloudRecycleItem = (data: CloudRecycleRestoreReqVO) => {
  return request.delete({ url: '/infra/cloud/recycle/permanent-delete', data })
}

/** 清空回收站 */
export const clearCloudRecycle = (spaceType: number) => {
  return request.delete({ url: '/infra/cloud/recycle/clear?spaceType=' + spaceType })
}
