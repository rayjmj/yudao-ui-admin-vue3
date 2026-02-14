import request from '@/config/axios'

export interface AnnouncementVO {
  id?: number
  title: string
  content: string
  status: number
  remark?: string
  creator?: string
  createTime?: string
}

/** 分页查询 */
export const getAnnouncementPage = (params: PageParam) => {
  return request.get({ url: '/hr/announcement/page', params })
}

/** 详情 */
export const getAnnouncement = (id: number) => {
  return request.get({ url: '/hr/announcement/get?id=' + id })
}

/** 新增 */
export const createAnnouncement = (data: AnnouncementVO) => {
  return request.post({ url: '/hr/announcement/create', data })
}

/** 修改 */
export const updateAnnouncement = (data: AnnouncementVO) => {
  return request.put({ url: '/hr/announcement/update', data })
}

/** 删除 */
export const deleteAnnouncement = (id: number) => {
  return request.delete({ url: '/hr/announcement/delete?id=' + id })
}

/** 批量删除 */
export const deleteAnnouncementList = (ids: number[]) => {
  return request.delete({ url: '/hr/announcement/delete-list', params: { ids: ids.join(',') } })
}
