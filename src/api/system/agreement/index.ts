import request from '@/config/axios'

export interface AgreementVO {
  id?: number
  type: string
  title: string
  content: string
  version?: string
  createTime?: Date
}

// 查询协议分页
export const getAgreementPage = (params: PageParam) => {
  return request.get({ url: '/system/agreement/page', params })
}

// 查询协议详情
export const getAgreement = (id: number) => {
  return request.get({ url: '/system/agreement/get?id=' + id })
}

// 根据类型查询协议（公开接口，无需登录）
export const getAgreementByType = (type: string) => {
  return request.get({ url: '/system/agreement/get-by-type', params: { type } })
}

// 新增协议
export const createAgreement = (data: AgreementVO) => {
  return request.post({ url: '/system/agreement/create', data })
}

// 修改协议
export const updateAgreement = (data: AgreementVO) => {
  return request.put({ url: '/system/agreement/update', data })
}

// 删除协议
export const deleteAgreement = (id: number) => {
  return request.delete({ url: '/system/agreement/delete?id=' + id })
}

// 批量删除协议
export const deleteAgreementList = (ids: number[]) => {
  return request.delete({ url: '/system/agreement/delete-list', params: { ids: ids.join(',') } })
}
