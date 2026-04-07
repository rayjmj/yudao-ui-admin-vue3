import request from '@/config/axios'

export interface ErpBomItemVO {
  id?: number
  materialId: number
  materialName?: string
  quantity: number
  unitId?: number
  unitName?: string
  remark?: string
}

export interface ErpBomVO {
  id?: number
  bomNo?: string
  productId: number
  productName?: string
  version: string
  status?: number
  remark?: string
  createTime?: Date
  items?: ErpBomItemVO[]
}

export const ErpBomApi = {
  getBomPage: async (params: any) => {
    return await request.get({ url: `/erp/bom/page`, params })
  },
  getBom: async (id: number) => {
    return await request.get({ url: `/erp/bom/get?id=` + id })
  },
  createBom: async (data: ErpBomVO) => {
    return await request.post({ url: `/erp/bom/create`, data })
  },
  updateBom: async (data: ErpBomVO) => {
    return await request.put({ url: `/erp/bom/update`, data })
  },
  deleteBom: async (id: number) => {
    return await request.delete({ url: `/erp/bom/delete?id=` + id })
  },
  generateBomNo: async () => {
    return await request.get({ url: `/erp/bom/generate-no` })
  },
  exportBom: async (params: any) => {
    return await request.download({ url: `/erp/bom/export-excel`, params })
  }
}
