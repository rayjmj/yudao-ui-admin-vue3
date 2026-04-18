import request from '@/config/axios'

/** 文件夹 VO */
export interface FolderVO {
  id?: number
  name: string
  parentId?: number
  resourceType: number
  sort?: number
  createTime?: Date
}

/** 文件夹 API */
export const FolderApi = {
  /** 创建文件夹 */
  createFolder: (data: FolderVO) => {
    return request.post({ url: '/databi/folder/create', data })
  },

  /** 更新文件夹 */
  updateFolder: (data: FolderVO) => {
    return request.put({ url: '/databi/folder/update', data })
  },

  /** 删除文件夹 */
  deleteFolder: (id: number) => {
    return request.delete({ url: '/databi/folder/delete?id=' + id })
  },

  /** 获取文件夹树形结构 */
  getFolderTree: (resourceType: number) => {
    return request.get({ url: '/databi/folder/tree?resourceType=' + resourceType })
  }
}
