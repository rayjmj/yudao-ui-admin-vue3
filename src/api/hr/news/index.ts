import request from '@/config/axios'

export interface NewsVO {
  id?: number
  title: string
  content: string
  summary?: string
  status: number
  remark?: string
  creator?: string
  createTime?: string
}

/** 分页查询 */
export const getNewsPage = (params: PageParam) => {
  return request.get({ url: '/hr/news/page', params })
}

/** 详情 */
export const getNews = (id: number) => {
  return request.get({ url: '/hr/news/get?id=' + id })
}

/** 新增 */
export const createNews = (data: NewsVO) => {
  return request.post({ url: '/hr/news/create', data })
}

/** 修改 */
export const updateNews = (data: NewsVO) => {
  return request.put({ url: '/hr/news/update', data })
}

/** 删除 */
export const deleteNews = (id: number) => {
  return request.delete({ url: '/hr/news/delete?id=' + id })
}

/** 批量删除 */
export const deleteNewsList = (ids: number[]) => {
  return request.delete({ url: '/hr/news/delete-list', params: { ids: ids.join(',') } })
}
