/**
 * 云盘管理 - 类型定义
 */

// ==================== 文件夹相关 ====================

/** 文件夹 VO */
export interface CloudFolderVO {
  id: number
  name: string
  parentId: number | null
  path: string
  spaceType: number // 1-个人 2-部门 3-企业
  deptId: number | null
  userId: number | null
  userName?: string // 创建者名称
  totalSize?: number // 文件夹总大小（字节）
  permission: number // 默认权限级别
  sort: number
  deleted: boolean // 是否删除（回收站）
  createTime: Date
  updateTime: Date
  // 前端扩展字段
  children?: CloudFolderVO[]
  isLeaf?: boolean
  fileCount?: number
  folderCount?: number
}

/** 文件夹创建/更新请求 */
export interface CloudFolderCreateReqVO {
  name: string
  parentId: number | null
  spaceType: number
  deptId?: number | null
}

export interface CloudFolderUpdateReqVO {
  id: number
  name: string
}

/** 文件夹移动请求 */
export interface CloudFolderMoveReqVO {
  id: number
  targetFolderId: number | null
}

// ==================== 文件相关 ====================

/** 文件 VO */
export interface CloudFileVO {
  id: number
  name: string
  originalName: string
  folderId: number
  path: string
  url: string
  size: number
  type: string // MIME类型
  extension: string
  spaceType: number
  deptId: number | null
  userId: number
  userName?: string
  deleted: boolean
  createTime: Date
  updateTime: Date
}

/** 文件上传请求 */
export interface CloudFileUploadReqVO {
  folderId: number
  fileId: number // 关联 infra_file 表的ID
}

/** 批量上传请求 */
export interface CloudFileBatchUploadReqVO {
  folderId: number
  fileIds: number[]
}

/** 文件移动请求 */
export interface CloudFileMoveReqVO {
  fileIds: number[]
  folderIds?: number[]
  targetFolderId: number | null
  copy?: boolean
}

/** 文件重命名请求 */
export interface CloudFileRenameReqVO {
  id: number
  name: string
}

/** 文件夹内容响应（包含文件和子文件夹） */
export interface CloudFolderContentVO {
  folders: CloudFolderVO[]
  files: CloudFileVO[]
  total: number
}

// ==================== 分享相关 ====================

/** 分享 VO */
export interface CloudShareVO {
  id: number
  shareType: number // 1-内部分享 2-外链分享
  resourceType: number // 1-文件 2-文件夹
  resourceId: number
  resourceName: string
  shareCode: string
  password: string | null
  expireTime: Date | null
  viewCount: number
  downloadCount: number
  maxDownloadCount: number | null
  status: number // 1-正常 2-已过期 3-已取消
  creatorId: number
  creatorName?: string
  createTime: Date
}

/** 创建分享请求 */
export interface CloudShareCreateReqVO {
  shareType: number
  resourceType: number
  resourceId: number
  password?: string | null
  expireTime?: Date | null
  maxDownloadCount?: number | null
  // 内部分享时的目标
  targetType?: number // 1-用户 2-角色 3-部门
  targetIds?: number[]
}

/** 分享访问请求 */
export interface CloudShareAccessReqVO {
  shareCode: string
  password?: string
}

/** 分享访问响应 */
export interface CloudShareAccessRespVO {
  share: CloudShareVO
  content: CloudFolderContentVO | CloudFileVO
}

// ==================== 权限相关 ====================

/** 文件夹权限 VO */
export interface CloudFolderPermissionVO {
  id: number
  folderId: number
  targetType: number // 1-用户 2-角色 3-部门
  targetId: number
  targetName?: string
  permission: number // 1-查看 2-上传 3-编辑 4-管理
  createTime: Date
}

/** 设置权限请求 */
export interface CloudFolderPermissionSetReqVO {
  folderId: number
  targetType: number
  targetId: number
  permission: number
}

/** 当前用户权限检查响应 */
export interface CloudPermissionCheckRespVO {
  folderId: number
  permission: number // 当前用户的权限级别
  isOwner: boolean
}

// ==================== 回收站相关 ====================

/** 回收站项目 VO */
export interface CloudRecycleItemVO {
  id: number
  resourceType: number // 1-文件 2-文件夹
  resourceId: number
  resourceName: string
  originalPath: string
  size: number
  deletedTime: Date
  deletedBy: number
  deletedByName?: string
}

/** 恢复请求 */
export interface CloudRecycleRestoreReqVO {
  resourceType: number
  resourceIds: number[]
}

// ==================== 统计相关 ====================

/** 存储统计 */
export interface CloudStorageStatVO {
  totalSize: number
  usedSize: number
  fileCount: number
  folderCount: number
}

// ==================== 列表项（文件+文件夹混合） ====================

/** 列表项类型（用于前端展示） */
export interface CloudListItemVO {
  id: number
  uniqueKey: string // 唯一键，用于表格 row-key（格式：folder-{id} 或 file-{id}）
  name: string
  type: 'folder' | 'file'
  size?: number
  fileType?: string
  extension?: string
  url?: string
  userId: number
  userName?: string
  permission?: number // 可见范围: 1-全部门 2-指定人员 3-仅创建者
  createTime: Date
  updateTime: Date
  // 原始数据
  raw: CloudFolderVO | CloudFileVO
}
