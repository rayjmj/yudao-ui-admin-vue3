import request from '@/config/axios'

export interface ErpMaterialPickingItemVO {
  id?: number
  materialId: number
  materialName?: string
  requiredQty?: number
  pickedQty: number
  batchId?: number
  batchNo?: string
  locationId?: number
}

export interface ErpMaterialPickingVO {
  id?: number
  pickingNo?: string
  workOrderId: number
  workOrderNo?: string
  warehouseId: number
  warehouseName?: string
  status?: number
  pickDate?: string
  remark?: string
  createTime?: Date
  items?: ErpMaterialPickingItemVO[]
}

export const ErpMaterialPickingApi = {
  getPickingPage: async (params: any) => {
    return await request.get({ url: `/erp/material-picking/page`, params })
  },
  getPicking: async (id: number) => {
    return await request.get({ url: `/erp/material-picking/get?id=` + id })
  },
  createPicking: async (data: ErpMaterialPickingVO) => {
    return await request.post({ url: `/erp/material-picking/create`, data })
  },
  updatePickingStatus: async (id: number, status: number) => {
    return await request.put({
      url: `/erp/material-picking/update-status`,
      params: { id, status }
    })
  },
  generatePickingNo: async () => {
    return await request.get({ url: `/erp/material-picking/generate-no` })
  },
  exportPicking: async (params: any) => {
    return await request.download({ url: `/erp/material-picking/export-excel`, params })
  }
}
