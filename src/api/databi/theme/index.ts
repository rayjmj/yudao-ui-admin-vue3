import request from '@/config/axios'

/** 主题 VO */
export interface ThemeVO {
  id?: number
  /** 主题名称 */
  name: string
  /** 主题类型 */
  type?: string
  /** Logo 地址 */
  logoUrl?: string
  /** 登录背景图地址 */
  loginBgUrl?: string
  /** 主色调 */
  primaryColor?: string
  /** 导航样式 */
  navStyle?: string
  /** 图表配色方案 */
  chartColorScheme?: string[]
  /** 自定义 CSS */
  customCss?: string
  /** 是否激活 */
  isActive?: boolean
  /** 创建时间 */
  createTime?: Date
}

/** 主题管理 API */
export const ThemeApi = {
  /** 创建主题 */
  createTheme: (data: ThemeVO) => {
    return request.post({ url: '/databi/theme/create', data })
  },

  /** 更新主题 */
  updateTheme: (data: ThemeVO) => {
    return request.put({ url: '/databi/theme/update', data })
  },

  /** 删除主题 */
  deleteTheme: (id: number) => {
    return request.delete({ url: '/databi/theme/delete', params: { id } })
  },

  /** 获取主题列表 */
  getThemeList: () => {
    return request.get({ url: '/databi/theme/list' })
  },

  /** 激活主题 */
  activateTheme: (id: number) => {
    return request.post({ url: '/databi/theme/activate', params: { id } })
  }
}
