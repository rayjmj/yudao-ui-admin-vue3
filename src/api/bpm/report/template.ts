import request from '@/config/axios'

/** 模板字段定义 */
export interface TemplateField {
  key: string
  label: string
  type: string // textarea / text / number / images / date
  required?: boolean
  placeholder?: string
  unit?: string
  maxCount?: number
}

/** 汇报模板 VO */
export interface ReportTemplateVO {
  id?: number
  name: string
  type: number
  icon?: string
  description?: string
  fields: TemplateField[]
  defaultReceiverIds?: number[]
  remindEnabled?: boolean
  remindCron?: string
  remindTime?: string
  status: number
  sort: number
  createTime?: string
}

/** 汇报模板 API */
export const ReportTemplateApi = {
  /** 获得汇报模板分页 */
  getTemplatePage: async (params: any) => {
    return await request.get({ url: `/bpm/report-template/page`, params })
  },

  /** 获取启用的模板列表 */
  getTemplateSimpleList: async () => {
    return await request.get({ url: `/bpm/report-template/simple-list` })
  },

  /** 获得汇报模板详情 */
  getTemplate: async (id: number) => {
    return await request.get({ url: `/bpm/report-template/get?id=` + id })
  },

  /** 创建汇报模板 */
  createTemplate: async (data: ReportTemplateVO) => {
    return await request.post({ url: `/bpm/report-template/create`, data })
  },

  /** 更新汇报模板 */
  updateTemplate: async (data: ReportTemplateVO) => {
    return await request.put({ url: `/bpm/report-template/update`, data })
  },

  /** 删除汇报模板 */
  deleteTemplate: async (id: number) => {
    return await request.delete({ url: `/bpm/report-template/delete?id=` + id })
  }
}
