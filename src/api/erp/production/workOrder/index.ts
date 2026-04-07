import request from '@/config/axios'

export interface ErpWorkOrderItemVO {
  id?: number
  materialId: number
  materialName?: string
  requiredQuantity?: number
  pickedQuantity?: number
  unitId?: number
}

export interface ErpWorkOrderVO {
  id?: number
  workOrderNo?: string
  productId: number
  productName?: string
  bomId: number
  bomNo?: string
  planQuantity: number
  completedQuantity?: number
  warehouseId?: number
  warehouseName?: string
  planStartDate?: string
  planEndDate?: string
  status?: number
  sourceType?: number
  sourceId?: number
  remark?: string
  createTime?: Date
  items?: ErpWorkOrderItemVO[]
}

export const ErpWorkOrderApi = {
  getWorkOrderPage: async (params: any) => {
    return await request.get({ url: `/erp/work-order/page`, params })
  },
  getWorkOrder: async (id: number) => {
    return await request.get({ url: `/erp/work-order/get?id=` + id })
  },
  createWorkOrder: async (data: ErpWorkOrderVO) => {
    return await request.post({ url: `/erp/work-order/create`, data })
  },
  updateWorkOrderStatus: async (id: number, status: number) => {
    return await request.put({
      url: `/erp/work-order/update-status`,
      params: { id, status }
    })
  },
  generateWorkOrderNo: async () => {
    return await request.get({ url: `/erp/work-order/generate-no` })
  },
  exportWorkOrder: async (params: any) => {
    return await request.download({ url: `/erp/work-order/export-excel`, params })
  }
}
