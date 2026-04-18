import request from '@/config/axios'

/** 收藏 VO */
export interface FavoriteVO {
  id?: number
  userId?: number
  resourceType: string
  resourceId: number
  createTime?: Date
}

/** 收藏保存请求 VO */
export interface FavoriteSaveReqVO {
  resourceType: string
  resourceId: number
}

/** 收藏 API */
export const FavoriteApi = {
  /** 添加收藏 */
  addFavorite: (data: FavoriteSaveReqVO) => {
    return request.post({ url: '/databi/favorite/add', data })
  },

  /** 取消收藏 */
  removeFavorite: (data: FavoriteSaveReqVO) => {
    return request.delete({ url: '/databi/favorite/remove', data })
  },

  /** 获取收藏列表 */
  getFavoriteList: () => {
    return request.get({ url: '/databi/favorite/list' })
  }
}
