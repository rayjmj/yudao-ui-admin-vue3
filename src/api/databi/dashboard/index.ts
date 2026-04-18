import request from '@/config/axios'

export interface DashboardVO {
  id?: number
  name: string
  status?: string // 后端是 String 类型: "draft" / "published"
  layoutConfig?: any
  globalStyle?: any
  watermarkEnabled?: boolean
  watermarkContent?: string
  externalParams?: any[]
  folderId?: number
  coverUrl?: string
  createTime?: Date
}

export interface DashboardWidgetVO {
  id?: number
  dashboardId: number
  widgetType: string
  chartId?: number
  title?: string
  gridX: number
  gridY: number
  gridW: number
  gridH: number
  config?: any
  styleConfig?: any
  ordinal?: number
}

export interface DashboardDetailVO {
  dashboard: DashboardVO
  widgets: DashboardWidgetVO[]
}

// 仪表盘管理 API
export const DashboardApi = {
  // 创建仪表盘
  createDashboard: (data: DashboardVO) => {
    return request.post({ url: '/databi/dashboard/create', data })
  },
  // 更新仪表盘
  updateDashboard: (data: DashboardVO) => {
    return request.put({ url: '/databi/dashboard/update', data })
  },
  // 删除仪表盘
  deleteDashboard: (id: number) => {
    return request.delete({ url: '/databi/dashboard/delete?id=' + id })
  },
  // 获取仪表盘详情
  getDashboard: (id: number) => {
    return request.get({ url: '/databi/dashboard/get?id=' + id })
  },
  // 获取仪表盘详情（含组件）
  getDashboardDetail: (id: number) => {
    return request.get({ url: '/databi/dashboard/detail?id=' + id })
  },
  // 分页查询
  getDashboardPage: (params: any) => {
    return request.get({ url: '/databi/dashboard/page', params })
  },
  // 发布仪表盘 — 后端接收 @RequestParam("id")
  publishDashboard: (id: number) => {
    return request.post({ url: '/databi/dashboard/publish?id=' + id })
  },
  // 回滚到已发布版本
  revertDashboard: (id: number) => {
    return request.post({ url: '/databi/dashboard/revert?id=' + id })
  },
  // 批量保存组件 — 后端: @RequestParam("dashboardId") + @RequestBody List<Widget>
  saveWidgetBatch: (dashboardId: number, widgets: DashboardWidgetVO[]) => {
    return request.post({ url: '/databi/dashboard/widget/save-batch?dashboardId=' + dashboardId, data: widgets })
  },
  // 获取组件列表
  getWidgetList: (dashboardId: number) => {
    return request.get({ url: '/databi/dashboard/widget/list?dashboardId=' + dashboardId })
  },
  // 保存移动端布局 — 后端: PUT /mobile-layout
  saveMobileLayout: (data: any) => {
    return request.put({ url: '/databi/dashboard/mobile-layout', data })
  },
  // 获取移动端布局 — 后端: GET /mobile-layout
  getMobileLayout: (dashboardId: number) => {
    return request.get({ url: '/databi/dashboard/mobile-layout?dashboardId=' + dashboardId })
  }
}
