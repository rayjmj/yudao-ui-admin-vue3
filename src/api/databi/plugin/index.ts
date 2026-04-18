import request from '@/config/axios'

/** 插件 VO */
export interface PluginVO {
  id?: number
  /** 插件名称 */
  name: string
  /** 插件类型 */
  type: string
  /** 类名 */
  className?: string
  /** 版本号 */
  version?: string
  /** 配置 */
  config?: any
  /** JAR 文件地址 */
  jarUrl?: string
  /** 是否启用 */
  enabled?: boolean
  /** 创建时间 */
  createTime?: Date
}

/** 插件管理 API */
export const PluginApi = {
  /** 创建插件 */
  createPlugin: (data: PluginVO) => {
    return request.post({ url: '/databi/plugin/create', data })
  },

  /** 删除插件 */
  deletePlugin: (id: number) => {
    return request.delete({ url: '/databi/plugin/delete', params: { id } })
  },

  /** 获取插件列表 */
  getPluginList: () => {
    return request.get({ url: '/databi/plugin/list' })
  },

  /** 切换插件启用状态 */
  togglePlugin: (id: number) => {
    return request.post({ url: '/databi/plugin/toggle', params: { id } })
  }
}
