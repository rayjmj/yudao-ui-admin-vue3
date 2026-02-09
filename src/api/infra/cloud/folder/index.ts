import request from '@/config/axios'
import type {
  CloudFolderVO,
  CloudFolderCreateReqVO,
  CloudFolderUpdateReqVO,
  CloudFolderMoveReqVO,
  CloudFolderContentVO
} from '../types'

/**
 * 云盘文件夹管理 API
 */

/** 查询文件夹分页列表 */
export const getCloudFolderPage = (params: any) => {
  return request.get({ url: '/infra/cloud/folder/page', params })
}

/** 查询文件夹树 */
export const getCloudFolderTree = (spaceType: number, deptId?: number) => {
  return request.get<CloudFolderVO[]>({
    url: '/infra/cloud/folder/tree',
    params: { spaceType, deptId }
  })
}

/** 查询文件夹详情 */
export const getCloudFolder = (id: number) => {
  return request.get<CloudFolderVO>({ url: '/infra/cloud/folder/get?id=' + id })
}

/** 查询文件夹内容（包含子文件夹和文件） */
export const getCloudFolderContent = (folderId: number | null, params?: any) => {
  return request.get<CloudFolderContentVO>({
    url: '/infra/cloud/folder/content',
    params: { folderId, ...params }
  })
}

/** 创建文件夹 */
export const createCloudFolder = (data: CloudFolderCreateReqVO) => {
  return request.post<number>({ url: '/infra/cloud/folder/create', data })
}

/** 更新文件夹 */
export const updateCloudFolder = (data: CloudFolderUpdateReqVO) => {
  return request.put({ url: '/infra/cloud/folder/update', data })
}

/** 删除文件夹 */
export const deleteCloudFolder = (id: number) => {
  return request.delete({ url: '/infra/cloud/folder/delete?id=' + id })
}

/** 批量删除文件夹 */
export const deleteCloudFolderBatch = (ids: number[]) => {
  return request.delete({ url: '/infra/cloud/folder/delete-batch', data: { ids } })
}

/** 移动文件夹 */
export const moveCloudFolder = (data: CloudFolderMoveReqVO) => {
  return request.post({
    url: '/infra/cloud/folder/move',
    params: { id: data.id, targetFolderId: data.targetFolderId }
  })
}

/** 获取文件夹路径（面包屑） */
export const getCloudFolderPath = (folderId: number) => {
  return request.get<CloudFolderVO[]>({ url: '/infra/cloud/folder/path?folderId=' + folderId })
}

/** 恢复文件夹（从回收站） */
export const restoreCloudFolder = (id: number) => {
  return request.put({ url: '/infra/cloud/folder/restore?id=' + id })
}

/** 彻底删除文件夹 */
export const permanentDeleteCloudFolder = (id: number) => {
  return request.delete({ url: '/infra/cloud/folder/permanent-delete?id=' + id })
}

/** 更新文件夹权限 */
export const updateCloudFolderPermission = (data: { id: number; visibleScope: number; visibleUserIds?: number[] }) => {
  return request.put({ url: '/infra/cloud/folder/update-permission', data })
}

/** 获取文件夹可见用户列表 */
export const getCloudFolderVisibleUsers = (folderId: number) => {
  return request.get<number[]>({ url: '/infra/cloud/folder/visible-users?folderId=' + folderId })
}
