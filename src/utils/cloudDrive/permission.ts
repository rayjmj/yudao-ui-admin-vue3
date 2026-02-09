/**
 * 云盘管理 - 权限工具函数
 */

import { useUserStore } from '@/store/modules/user'
import { SPACE_TYPE, PERMISSION_LEVEL } from './constants'
import type { CloudFolderVO, CloudFileVO, CloudPermissionCheckRespVO } from '@/api/infra/cloud/types'

/**
 * 检查当前用户是否有指定权限
 */
export const useCloudPermission = () => {
  const userStore = useUserStore()

  /**
   * 检查是否为文件/文件夹的所有者
   */
  const isOwner = (item: CloudFolderVO | CloudFileVO): boolean => {
    return item.userId === userStore.getUser?.id
  }

  /**
   * 检查个人空间权限
   * 个人空间只有所有者可以访问
   */
  const checkPersonalSpacePermission = (item: CloudFolderVO | CloudFileVO): boolean => {
    return isOwner(item)
  }

  /**
   * 检查部门空间权限
   * 基于用户所属部门和数据权限范围
   */
  const checkDeptSpacePermission = (
    item: CloudFolderVO | CloudFileVO,
    userDeptId: number | undefined,
    deptDataScope: number
  ): boolean => {
    if (!item.deptId) return false

    // 数据权限范围
    // 1: 全部数据权限
    // 2: 指定部门数据权限
    // 3: 本部门数据权限
    // 4: 本部门及以下数据权限
    // 5: 仅本人数据权限

    switch (deptDataScope) {
      case 1: // 全部数据权限
        return true
      case 3: // 本部门数据权限
        return item.deptId === userDeptId
      case 5: // 仅本人数据权限
        return isOwner(item)
      default:
        // 其他情况需要后端配合检查
        return true
    }
  }

  /**
   * 根据权限检查结果判断是否可以执行操作
   */
  const hasPermission = (
    permissionCheck: CloudPermissionCheckRespVO | null,
    requiredLevel: number
  ): boolean => {
    if (!permissionCheck) return false
    if (permissionCheck.isOwner) return true
    return permissionCheck.permission >= requiredLevel
  }

  /**
   * 检查是否可以查看
   */
  const canView = (permissionCheck: CloudPermissionCheckRespVO | null): boolean => {
    return hasPermission(permissionCheck, PERMISSION_LEVEL.VIEW)
  }

  /**
   * 检查是否可以上传
   */
  const canUpload = (permissionCheck: CloudPermissionCheckRespVO | null): boolean => {
    return hasPermission(permissionCheck, PERMISSION_LEVEL.UPLOAD)
  }

  /**
   * 检查是否可以编辑
   */
  const canEdit = (permissionCheck: CloudPermissionCheckRespVO | null): boolean => {
    return hasPermission(permissionCheck, PERMISSION_LEVEL.EDIT)
  }

  /**
   * 检查是否可以管理
   */
  const canManage = (permissionCheck: CloudPermissionCheckRespVO | null): boolean => {
    return hasPermission(permissionCheck, PERMISSION_LEVEL.MANAGE)
  }

  /**
   * 检查是否可以删除文件
   * 所有者或管理权限可以删除
   */
  const canDeleteFile = (
    file: CloudFileVO,
    permissionCheck: CloudPermissionCheckRespVO | null
  ): boolean => {
    if (isOwner(file)) return true
    return canManage(permissionCheck)
  }

  /**
   * 检查是否可以删除文件夹
   * 仅管理权限可以删除文件夹
   */
  const canDeleteFolder = (permissionCheck: CloudPermissionCheckRespVO | null): boolean => {
    return canManage(permissionCheck)
  }

  /**
   * 检查是否可以设置权限
   * 仅管理权限或所有者可以设置
   */
  const canSetPermission = (permissionCheck: CloudPermissionCheckRespVO | null): boolean => {
    if (!permissionCheck) return false
    return permissionCheck.isOwner || permissionCheck.permission >= PERMISSION_LEVEL.MANAGE
  }

  /**
   * 检查是否可以分享
   * 查看权限及以上可以分享
   */
  const canShare = (permissionCheck: CloudPermissionCheckRespVO | null): boolean => {
    return canView(permissionCheck)
  }

  return {
    isOwner,
    checkPersonalSpacePermission,
    checkDeptSpacePermission,
    hasPermission,
    canView,
    canUpload,
    canEdit,
    canManage,
    canDeleteFile,
    canDeleteFolder,
    canSetPermission,
    canShare
  }
}

/**
 * 获取空间类型标签
 */
export const getSpaceTypeLabel = (spaceType: number): string => {
  switch (spaceType) {
    case SPACE_TYPE.PERSONAL:
      return '个人空间'
    case SPACE_TYPE.DEPARTMENT:
      return '部门空间'
    case SPACE_TYPE.ENTERPRISE:
      return '企业空间'
    default:
      return '未知'
  }
}

/**
 * 获取权限级别标签
 */
export const getPermissionLevelLabel = (level: number): string => {
  switch (level) {
    case PERMISSION_LEVEL.VIEW:
      return '仅查看'
    case PERMISSION_LEVEL.UPLOAD:
      return '可上传'
    case PERMISSION_LEVEL.EDIT:
      return '可编辑'
    case PERMISSION_LEVEL.MANAGE:
      return '可管理'
    default:
      return '无权限'
  }
}
