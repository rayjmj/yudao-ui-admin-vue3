import request from '@/config/axios'

/** 汇报记录 VO */
export interface ReportVO {
  id?: number
  templateId: number
  templateName?: string
  templateType?: number
  userId?: number
  userNickname?: string
  userAvatar?: string
  deptName?: string
  title?: string
  content: Record<string, any>
  reportDate: string
  status: number
  readCount?: number
  commentCount?: number
  createTime?: string
  receivers?: ReceiverVO[]
}

/** 接收人 VO */
export interface ReceiverVO {
  userId: number
  userNickname?: string
  userAvatar?: string
  readStatus: number
  readTime?: string
}

/** 汇报记录 API */
export const ReportApi = {
  /** 提交/保存汇报 */
  createReport: async (data: any) => {
    return await request.post({ url: `/bpm/report/create`, data })
  },

  /** 更新汇报草稿 */
  updateReport: async (data: any) => {
    return await request.put({ url: `/bpm/report/update`, data })
  },

  /** 删除汇报 */
  deleteReport: async (id: number) => {
    return await request.delete({ url: `/bpm/report/delete?id=` + id })
  },

  /** 获得汇报详情 */
  getReport: async (id: number) => {
    return await request.get({ url: `/bpm/report/get?id=` + id })
  },

  /** 我提交的汇报分页 */
  getMyReportPage: async (params: any) => {
    return await request.get({ url: `/bpm/report/page-my`, params })
  },

  /** 我收到的汇报分页 */
  getReceivedReportPage: async (params: any) => {
    return await request.get({ url: `/bpm/report/page-received`, params })
  },

  /** 所有汇报分页（管理端） */
  getReportPage: async (params: any) => {
    return await request.get({ url: `/bpm/report/page`, params })
  },

  /** 标记汇报已读 */
  readReport: async (id: number) => {
    return await request.put({ url: `/bpm/report/read?id=` + id })
  }
}
