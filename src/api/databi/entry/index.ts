import request from '@/config/axios'

/** 录入表单 VO */
export interface EntryFormVO {
  id?: number
  /** 表单名称 */
  name: string
  /** 数据源编号 */
  datasourceId: number
  /** 目标表 */
  targetTable: string
  /** 表单配置 */
  formConfig?: any
  /** 提交 SQL 模板 */
  submitSqlTemplate?: string
  /** 描述 */
  description?: string
  /** 状态 */
  status?: number
  /** 文件夹编号 */
  folderId?: number
  /** 创建时间 */
  createTime?: Date
}

/** 录入任务 VO */
export interface EntryTaskVO {
  id?: number
  /** 表单编号 */
  formId: number
  /** 任务名称 */
  name: string
  /** 分配类型 */
  assignType?: string
  /** 分配人员编号列表 */
  assignIds?: number[]
  /** 开始时间 */
  startTime?: Date
  /** 结束时间 */
  endTime?: Date
  /** 状态 */
  status?: number
}

/** 录入记录提交 VO */
export interface EntryRecordSubmitVO {
  /** 任务编号 */
  taskId: number
  /** 表单编号 */
  formId: number
  /** 提交数据 */
  submitData?: any
}

/** 数据录入 API */
export const EntryApi = {
  // ========== 表单管理 ==========

  /** 创建录入表单 */
  createEntryForm: (data: EntryFormVO) => {
    return request.post({ url: '/databi/entry/form/create', data })
  },

  /** 更新录入表单 */
  updateEntryForm: (data: EntryFormVO) => {
    return request.put({ url: '/databi/entry/form/update', data })
  },

  /** 删除录入表单 */
  deleteEntryForm: (id: number) => {
    return request.delete({ url: '/databi/entry/form/delete', params: { id } })
  },

  /** 获取录入表单详情 */
  getEntryForm: (id: number) => {
    return request.get({ url: '/databi/entry/form/get', params: { id } })
  },

  /** 获取录入表单分页 */
  getEntryFormPage: (params: any) => {
    return request.get({ url: '/databi/entry/form/page', params })
  },

  // ========== 任务管理 ==========

  /** 创建录入任务 */
  createEntryTask: (data: EntryTaskVO) => {
    return request.post({ url: '/databi/entry/task/create', data })
  },

  /** 更新录入任务 */
  updateEntryTask: (data: EntryTaskVO) => {
    return request.put({ url: '/databi/entry/task/update', data })
  },

  /** 删除录入任务 */
  deleteEntryTask: (id: number) => {
    return request.delete({ url: '/databi/entry/task/delete', params: { id } })
  },

  /** 获取录入任务分页 */
  getEntryTaskPage: (params: any) => {
    return request.get({ url: '/databi/entry/task/page', params })
  },

  // ========== 记录管理 ==========

  /** 提交录入记录 */
  submitEntryRecord: (data: EntryRecordSubmitVO) => {
    return request.post({ url: '/databi/entry/submit', data })
  },

  /** 获取录入记录分页 */
  getEntryRecordPage: (params: any) => {
    return request.get({ url: '/databi/entry/record/page', params })
  }
}
