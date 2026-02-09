/**
 * 云盘管理 - 常量定义
 */

/** 空间类型 */
export const SPACE_TYPE = {
  PERSONAL: 1, // 个人空间
  DEPARTMENT: 2, // 部门空间
  ENTERPRISE: 3 // 企业空间
} as const

export const SPACE_TYPE_OPTIONS = [
  { label: '个人空间', value: SPACE_TYPE.PERSONAL },
  { label: '部门空间', value: SPACE_TYPE.DEPARTMENT },
  { label: '企业空间', value: SPACE_TYPE.ENTERPRISE }
]

/** 权限级别 */
export const PERMISSION_LEVEL = {
  VIEW: 1, // 仅查看（预览、下载）
  UPLOAD: 2, // 可上传
  EDIT: 3, // 可编辑（重命名、删除自己的文件）
  MANAGE: 4 // 可管理（管理权限、删除所有文件）
} as const

export const PERMISSION_LEVEL_OPTIONS = [
  { label: '仅查看', value: PERMISSION_LEVEL.VIEW, description: '可预览、下载文件' },
  { label: '可上传', value: PERMISSION_LEVEL.UPLOAD, description: '可上传文件' },
  { label: '可编辑', value: PERMISSION_LEVEL.EDIT, description: '可重命名、删除自己的文件' },
  { label: '可管理', value: PERMISSION_LEVEL.MANAGE, description: '可管理权限、删除所有文件' }
]

/** 分享类型 */
export const SHARE_TYPE = {
  INTERNAL: 1, // 内部分享
  EXTERNAL: 2 // 外链分享
} as const

export const SHARE_TYPE_OPTIONS = [
  { label: '内部分享', value: SHARE_TYPE.INTERNAL, description: '分享给系统内用户' },
  { label: '外链分享', value: SHARE_TYPE.EXTERNAL, description: '生成公开链接' }
]

/** 资源类型 */
export const RESOURCE_TYPE = {
  FILE: 1, // 文件
  FOLDER: 2 // 文件夹
} as const

/** 分享状态 */
export const SHARE_STATUS = {
  ACTIVE: 1, // 正常
  EXPIRED: 2, // 已过期
  CANCELLED: 3 // 已取消
} as const

export const SHARE_STATUS_OPTIONS = [
  { label: '正常', value: SHARE_STATUS.ACTIVE, type: 'success' },
  { label: '已过期', value: SHARE_STATUS.EXPIRED, type: 'info' },
  { label: '已取消', value: SHARE_STATUS.CANCELLED, type: 'danger' }
]

/** 权限目标类型 */
export const PERMISSION_TARGET_TYPE = {
  USER: 1, // 用户
  ROLE: 2, // 角色
  DEPARTMENT: 3 // 部门
} as const

export const PERMISSION_TARGET_TYPE_OPTIONS = [
  { label: '用户', value: PERMISSION_TARGET_TYPE.USER },
  { label: '角色', value: PERMISSION_TARGET_TYPE.ROLE },
  { label: '部门', value: PERMISSION_TARGET_TYPE.DEPARTMENT }
]

/** 视图模式 */
export const VIEW_MODE = {
  LIST: 'list', // 列表视图
  GRID: 'grid' // 网格视图
} as const

/** 排序字段 */
export const SORT_FIELD = {
  NAME: 'name',
  SIZE: 'size',
  CREATE_TIME: 'createTime',
  UPDATE_TIME: 'updateTime'
} as const

export const SORT_FIELD_OPTIONS = [
  { label: '名称', value: SORT_FIELD.NAME },
  { label: '大小', value: SORT_FIELD.SIZE },
  { label: '创建时间', value: SORT_FIELD.CREATE_TIME },
  { label: '修改时间', value: SORT_FIELD.UPDATE_TIME }
]

/** 排序方向 */
export const SORT_ORDER = {
  ASC: 'asc',
  DESC: 'desc'
} as const

/** 文件大小格式化 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

/** 生成随机提取码 */
export const generateSharePassword = (length: number = 4): string => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789'
  let result = ''
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

/** 判断是否为图片文件 */
export const isImageFile = (extension: string): boolean => {
  const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg', 'ico']
  return imageExtensions.includes(extension.toLowerCase().replace('.', ''))
}

/** 判断是否为视频文件 */
export const isVideoFile = (extension: string): boolean => {
  const videoExtensions = ['mp4', 'webm', 'ogg', 'avi', 'mov', 'wmv', 'flv', 'mkv']
  return videoExtensions.includes(extension.toLowerCase().replace('.', ''))
}

/** 判断是否为音频文件 */
export const isAudioFile = (extension: string): boolean => {
  const audioExtensions = ['mp3', 'wav', 'ogg', 'flac', 'aac', 'wma']
  return audioExtensions.includes(extension.toLowerCase().replace('.', ''))
}

/** 判断是否为PDF文件 */
export const isPdfFile = (extension: string): boolean => {
  return extension.toLowerCase().replace('.', '') === 'pdf'
}

/** 判断是否可预览 */
export const isPreviewable = (extension: string): boolean => {
  return isImageFile(extension) || isVideoFile(extension) || isAudioFile(extension) || isPdfFile(extension)
}
