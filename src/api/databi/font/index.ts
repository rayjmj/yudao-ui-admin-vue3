import request from '@/config/axios'

/** 字体 VO */
export interface FontVO {
  id?: number
  /** 字体名称 */
  name: string
  /** 字体族 */
  fontFamily: string
  /** 文件地址 */
  fileUrl?: string
  /** 文件大小（字节） */
  fileSize?: number
  /** 状态 */
  status?: number
  /** 创建时间 */
  createTime?: Date
}

/** 字体管理 API */
export const FontApi = {
  /** 上传字体文件 */
  uploadFont: (file: File, name: string, fontFamily: string) => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('name', name)
    formData.append('fontFamily', fontFamily)
    return request.post({
      url: '/databi/font/upload',
      data: formData,
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  },

  /** 删除字体 */
  deleteFont: (id: number) => {
    return request.delete({ url: '/databi/font/delete', params: { id } })
  },

  /** 获取字体列表 */
  getFontList: () => {
    return request.get({ url: '/databi/font/list' })
  },

  /** 获取字体 CSS */
  getFontCss: () => {
    return request.get({ url: '/databi/font/css' })
  }
}
