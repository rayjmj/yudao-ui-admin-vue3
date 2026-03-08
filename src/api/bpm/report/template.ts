import request from '@/config/axios'

/** 模板字段定义（与工作流一致：可含 labelI18n/placeholderI18n 多语言 JSON） */
export interface TemplateField {
  key: string
  label: string
  labelI18n?: string // 多语言 JSON，如 {"zh":"今日完成工作","en":"Today\'s work","ja":"本日の完了業務"}
  type: string // textarea / text / number / images / date
  required?: boolean
  placeholder?: string
  placeholderI18n?: string // 多语言 JSON
  unit?: string
  maxCount?: number
}

/** 汇报模板 VO */
export interface ReportTemplateVO {
  id?: number
  name: string
  nameI18n?: string // 多语言 JSON，如 {"zh":"日报","en":"Daily Report","ja":"日報"}
  type: number
  icon?: string
  description?: string
  descriptionI18n?: string // 多语言 JSON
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

  /** 获取启用的模板列表（可选 lang：zh/en/ja，与工作流一致） */
  getTemplateSimpleList: async (params?: { lang?: string }) => {
    return await request.get({ url: `/bpm/report-template/simple-list`, params })
  },

  /** 获得汇报模板详情（可选 lang：zh/en/ja，返回多语言解析后的 name/description/fields） */
  getTemplate: async (id: number, params?: { lang?: string }) => {
    return await request.get({ url: `/bpm/report-template/get`, params: { id, ...params } })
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
