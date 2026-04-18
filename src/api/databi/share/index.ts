import request from '@/config/axios'

/** 分享链接 VO */
export interface ShareLinkVO {
  id?: number
  resourceType: number
  resourceId: number
  token?: string
  hasPassword?: boolean
  password?: string
  expireTime?: Date
  enabled?: boolean
  createTime?: Date
}

/** 内部分享 VO */
export interface ShareInternalVO {
  id?: number
  resourceType: number
  resourceId: number
  grantType?: string
  grantId: number
  permissionLevel?: string
  expireTime?: Date
}

/** 分享访问请求 VO */
export interface ShareAccessReqVO {
  token: string
  password?: string
}

/** 分享 API */
export const ShareApi = {
  // ==================== 外部分享 ====================

  /** 创建分享链接 */
  createShareLink: (data: ShareLinkVO) => {
    return request.post({ url: '/databi/share/create', data })
  },

  /** 更新分享链接 */
  updateShareLink: (data: ShareLinkVO) => {
    return request.put({ url: '/databi/share/update', data })
  },

  /** 删除分享链接 */
  deleteShareLink: (id: number) => {
    return request.delete({ url: '/databi/share/delete?id=' + id })
  },

  /** 获取分享链接列表 */
  getShareLinkList: (resourceType: number, resourceId: number) => {
    return request.get({
      url: '/databi/share/list?resourceType=' + resourceType + '&resourceId=' + resourceId
    })
  },

  /** 公开访问分享链接 */
  accessShareLink: (data: ShareAccessReqVO) => {
    return request.post({ url: '/databi/share/public/access', data })
  },

  // ==================== 内部分享 ====================

  /** 批量保存内部分享 */
  saveShareInternalBatch: (data: ShareInternalVO[]) => {
    return request.post({ url: '/databi/share-internal/save-batch', data })
  },

  /** 获取内部分享列表 */
  getShareInternalList: (resourceType: number, resourceId: number) => {
    return request.get({
      url: '/databi/share-internal/list?resourceType=' + resourceType + '&resourceId=' + resourceId
    })
  },

  /** 删除内部分享 */
  deleteShareInternal: (id: number) => {
    return request.delete({ url: '/databi/share-internal/delete?id=' + id })
  }
}
