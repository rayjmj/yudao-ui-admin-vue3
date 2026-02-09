import request from '@/config/axios'
import type {
  CloudFolderPermissionVO,
  CloudFolderPermissionSetReqVO,
  CloudPermissionCheckRespVO
} from '../types'

/**
 * 云盘权限管理 API
 */

/** 查询文件夹权限列表 */
export const getCloudFolderPermissionList = (folderId: number) => {
  return request.get<CloudFolderPermissionVO[]>({
    url: '/infra/cloud/permission/list',
    params: { folderId }
  })
}

/** 设置文件夹权限 */
export const setCloudFolderPermission = (data: CloudFolderPermissionSetReqVO) => {
  return request.post({ url: '/infra/cloud/permission/set', data })
}

/** 批量设置权限 */
export const batchSetCloudFolderPermission = (folderId: number, permissions: Omit<CloudFolderPermissionSetReqVO, 'folderId'>[]) => {
  return request.post({
    url: '/infra/cloud/permission/batch-set',
    data: { folderId, permissions }
  })
}

/** 删除权限 */
export const deleteCloudFolderPermission = (id: number) => {
  return request.delete({ url: '/infra/cloud/permission/delete?id=' + id })
}

/** 检查当前用户对文件夹的权限 */
export const checkCloudFolderPermission = (folderId: number) => {
  return request.get<CloudPermissionCheckRespVO>({
    url: '/infra/cloud/permission/check',
    params: { folderId }
  })
}

/** 继承父文件夹权限 */
export const inheritCloudFolderPermission = (folderId: number) => {
  return request.post({ url: '/infra/cloud/permission/inherit?folderId=' + folderId })
}
