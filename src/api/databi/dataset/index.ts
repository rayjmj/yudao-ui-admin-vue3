import request from '@/config/axios'

/** 数据集 VO */
export interface DatasetVO {
  id?: number
  name: string
  type: string
  datasourceId?: number
  sqlContent?: string
  sqlParams?: any[]
  joinConfig?: any
  apiUrl?: string
  apiMethod?: string
  apiHeaders?: any
  apiBody?: string
  apiDataPath?: string
  excelFileUrl?: string
  cacheEnabled?: boolean
  cacheRefreshCron?: string
  folderId?: number
  status?: number
  createTime?: Date
}

/** 数据集字段 VO */
export interface DatasetFieldVO {
  id?: number
  datasetId: number
  originName?: string
  alias?: string
  fieldType?: string
  role?: string
  isComputed?: boolean
  computedExpr?: string
  dateFormat?: string
  ordinal?: number
  groupConfig?: any
  desensitizeRule?: string
}

/** 数据集 API */
export const DatasetApi = {
  /** 创建数据集 */
  createDataset: (data: DatasetVO) => {
    return request.post({ url: '/databi/dataset/create', data })
  },

  /** 更新数据集 */
  updateDataset: (data: DatasetVO) => {
    return request.put({ url: '/databi/dataset/update', data })
  },

  /** 删除数据集 */
  deleteDataset: (id: number) => {
    return request.delete({ url: '/databi/dataset/delete?id=' + id })
  },

  /** 获取数据集详情 */
  getDataset: (id: number) => {
    return request.get({ url: '/databi/dataset/get?id=' + id })
  },

  /** 获取数据集分页列表 */
  getDatasetPage: (params: any) => {
    return request.get({ url: '/databi/dataset/page', params })
  },

  /** 获取数据集列表 */
  getDatasetList: () => {
    return request.get({ url: '/databi/dataset/list' })
  },

  /** 批量保存数据集字段 */
  saveDatasetFieldBatch: (datasetId: number, data: DatasetFieldVO[]) => {
    return request.post({ url: '/databi/dataset/field/save-batch?datasetId=' + datasetId, data })
  },

  /** 获取数据集字段列表 */
  getDatasetFieldList: (datasetId: number) => {
    return request.get({ url: '/databi/dataset/field/list?datasetId=' + datasetId })
  },

  /** 预览数据集数据 */
  previewDataset: (datasetId: number, params?: any) => {
    return request.post({ url: '/databi/dataset/preview?datasetId=' + datasetId, data: params })
  },

  /** 上传 Excel 文件 */
  uploadExcel: (file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    return request.post({ url: '/databi/dataset/upload-excel', data: formData })
  },

  /** 同步数据集字段 */
  syncDatasetFields: (datasetId: number) => {
    return request.post({ url: '/databi/dataset/sync-fields?datasetId=' + datasetId })
  }
}
