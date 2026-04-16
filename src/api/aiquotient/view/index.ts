import request from '@/config/axios'

export interface AqViewVO {
  id?: number
  datasourceId: number
  viewName: string
  viewComment?: string
  viewSql: string
  columns?: string
  status: number
  createTime?: Date
}

export const AqViewApi = {
  getViewList: async (datasourceId: number) =>
    await request.get({ url: `/aiquotient/view/list?datasourceId=${datasourceId}` }),
  getView: async (id: number) =>
    await request.get({ url: `/aiquotient/view/get?id=${id}` }),
  createView: async (data: AqViewVO) =>
    await request.post({ url: '/aiquotient/view/create', data }),
  updateView: async (data: AqViewVO) =>
    await request.put({ url: '/aiquotient/view/update', data }),
  deleteView: async (id: number) =>
    await request.delete({ url: `/aiquotient/view/delete?id=${id}` })
}
