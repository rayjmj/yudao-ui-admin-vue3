import request from '@/config/axios'

export interface AqPermissionVO {
  id?: number
  datasourceId: number
  name: string
  type: number
  tableName: string
  filterExpr?: string
  userIds?: string
  status: number
  createTime?: Date
}

export const AqPermissionApi = {
  getPermissionPage: async (params: any) =>
    await request.get({ url: '/aiquotient/permission/page', params }),
  getPermission: async (id: number) =>
    await request.get({ url: `/aiquotient/permission/get?id=${id}` }),
  getPermissionList: async (datasourceId: number) =>
    await request.get({ url: `/aiquotient/permission/list?datasourceId=${datasourceId}` }),
  createPermission: async (data: AqPermissionVO) =>
    await request.post({ url: '/aiquotient/permission/create', data }),
  updatePermission: async (data: AqPermissionVO) =>
    await request.put({ url: '/aiquotient/permission/update', data }),
  deletePermission: async (id: number) =>
    await request.delete({ url: `/aiquotient/permission/delete?id=${id}` })
}
