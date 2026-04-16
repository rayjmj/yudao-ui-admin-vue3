import request from '@/config/axios'

export interface AqDashboardVO {
  id?: number
  name: string
  description?: string
  layoutConfig?: string
  status: number
  createTime?: Date
}

export interface AqDashboardWidgetVO {
  id?: number
  dashboardId: number
  recordId?: number
  type: string
  title?: string
  config?: string
  positionX: number
  positionY: number
  width: number
  height: number
  sort: number
}

export const AqDashboardApi = {
  getDashboardPage: async (params: any) =>
    await request.get({ url: '/aiquotient/dashboard/page', params }),
  getDashboard: async (id: number) =>
    await request.get({ url: `/aiquotient/dashboard/get?id=${id}` }),
  createDashboard: async (data: AqDashboardVO) =>
    await request.post({ url: '/aiquotient/dashboard/create', data }),
  updateDashboard: async (data: AqDashboardVO) =>
    await request.put({ url: '/aiquotient/dashboard/update', data }),
  deleteDashboard: async (id: number) =>
    await request.delete({ url: `/aiquotient/dashboard/delete?id=${id}` }),
  // 组件管理
  saveWidgetList: async (dashboardId: number, widgets: any[]) =>
    await request.post({ url: `/aiquotient/dashboard/widget/save-list?dashboardId=${dashboardId}`, data: widgets }),
  getWidgetList: async (dashboardId: number) =>
    await request.get({ url: `/aiquotient/dashboard/widget/list?dashboardId=${dashboardId}` })
}
