import request from '@/config/axios'

/** 模板 VO */
export interface TemplateVO {
  id?: number
  name: string
  category?: string
  thumbnailUrl?: string
  snapshotData?: string
  description?: string
  tags?: string
  useCount?: number
  isBuiltin?: boolean
  status?: number
  createTime?: Date
}

/** 模板应用请求 VO */
export interface TemplateApplyReqVO {
  templateId: number
  datasourceId: number
  fieldMapping?: any
}

/** 模板 API */
export const TemplateApi = {
  /** 创建模板 */
  createTemplate: (data: TemplateVO) => {
    return request.post({ url: '/databi/template/create', data })
  },

  /** 更新模板 */
  updateTemplate: (data: TemplateVO) => {
    return request.put({ url: '/databi/template/update', data })
  },

  /** 删除模板 */
  deleteTemplate: (id: number) => {
    return request.delete({ url: '/databi/template/delete?id=' + id })
  },

  /** 获取模板详情 */
  getTemplate: (id: number) => {
    return request.get({ url: '/databi/template/get?id=' + id })
  },

  /** 获取模板分页列表 */
  getTemplatePage: (params: any) => {
    return request.get({ url: '/databi/template/page', params })
  },

  /** 导出为模板 */
  exportTemplate: (resourceId: number, resourceType: string) => {
    return request.post({
      url: '/databi/template/export',
      params: { resourceId, resourceType }
    })
  },

  /** 应用模板 */
  applyTemplate: (data: TemplateApplyReqVO) => {
    return request.post({ url: '/databi/template/apply', data })
  }
}
