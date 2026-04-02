import request from '@/config/axios'

// ERP 产品批次 VO
export interface ProductBatchVO {
  id: number // 批次编号
  batchNo: string // 批次号
  productId: number // 产品编号
  productName?: string // 产品名称
  manufactureDate: string // 生产日期
  expiryDate: string // 有效期至
  totalCount: number // 入库总数量
  remainCount: number // 剩余可用数量
  status: number // 批次状态：0-正常 1-已锁定 2-已耗尽
  supplierId?: number // 供应商编号
  supplierName?: string // 供应商名称
  remark?: string // 备注
  createTime?: Date // 创建时间
}

// ERP 产品批次 API
export const ProductBatchApi = {
  // 查询产品批次分页
  getProductBatchPage: async (params: any) => {
    return await request.get({ url: `/erp/product-batch/page`, params })
  },

  // 查询产品批次详情
  getProductBatch: async (id: number) => {
    return await request.get({ url: `/erp/product-batch/get?id=` + id })
  },

  // 新增产品批次
  createProductBatch: async (data: ProductBatchVO) => {
    return await request.post({ url: `/erp/product-batch/create`, data })
  },

  // 修改产品批次
  updateProductBatch: async (data: ProductBatchVO) => {
    return await request.put({ url: `/erp/product-batch/update`, data })
  },

  // 删除产品批次
  deleteProductBatch: async (id: number) => {
    return await request.delete({ url: `/erp/product-batch/delete?id=` + id })
  },

  // 获得产品的可用批次列表（FIFO排序）
  getAvailableBatches: async (productId: number) => {
    return await request.get({ url: `/erp/product-batch/list-by-product`, params: { productId } })
  },

  // 更新批次状态（锁定/解锁）
  updateBatchStatus: async (id: number, status: number) => {
    return await request.put({
      url: `/erp/product-batch/update-status`,
      params: { id, status }
    })
  },

  // 生成批次号
  generateBatchNo: async () => {
    return await request.get({ url: `/erp/product-batch/generate-no` })
  },

  // 导出产品批次 Excel
  exportProductBatch: async (params) => {
    return await request.download({ url: `/erp/product-batch/export-excel`, params })
  }
}
