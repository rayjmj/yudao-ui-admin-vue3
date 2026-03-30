import request from '@/config/axios'

export interface CostCenterVO {
  id: number
  code: string
  name: string
  parentId: number
  level: number
  status: number
  remark: string
  children?: CostCenterVO[]
}

export const CostCenterApi = {
  getCostCenterList: async (params: any) => {
    return await request.get({ url: `/erp/cost-center/list`, params })
  },
  getCostCenterSimpleList: async () => {
    return await request.get({ url: `/erp/cost-center/simple-list` })
  },
  getCostCenter: async (id: number) => {
    return await request.get({ url: `/erp/cost-center/get?id=` + id })
  },
  createCostCenter: async (data: CostCenterVO) => {
    return await request.post({ url: `/erp/cost-center/create`, data })
  },
  updateCostCenter: async (data: CostCenterVO) => {
    return await request.put({ url: `/erp/cost-center/update`, data })
  },
  deleteCostCenter: async (id: number) => {
    return await request.delete({ url: `/erp/cost-center/delete?id=` + id })
  }
}
