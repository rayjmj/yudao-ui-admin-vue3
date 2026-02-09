import request from '@/config/axios'

/** 汇报评论 VO */
export interface ReportCommentVO {
  id?: number
  reportId: number
  userId?: number
  userNickname?: string
  userAvatar?: string
  content: string
  parentId?: number
  createTime?: string
  children?: ReportCommentVO[]
}

/** 汇报评论 API */
export const ReportCommentApi = {
  /** 发表评论 */
  createComment: async (data: any) => {
    return await request.post({ url: `/bpm/report-comment/create`, data })
  },

  /** 删除评论 */
  deleteComment: async (id: number) => {
    return await request.delete({ url: `/bpm/report-comment/delete?id=` + id })
  },

  /** 获取汇报的评论列表 */
  getCommentList: async (reportId: number) => {
    return await request.get({ url: `/bpm/report-comment/list?reportId=` + reportId })
  }
}
