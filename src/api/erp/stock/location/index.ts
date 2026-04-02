import request from '@/config/axios'

// ERP 仓库库位 VO
export interface WarehouseLocationVO {
  id: number // 库位编号
  warehouseId: number // 仓库编号
  warehouseName?: string // 仓库名称
  locationCode: string // 库位编码
  locationName: string // 库位名称
  areaCode?: string // 库区编码
  shelfCode?: string // 货架编码
  level?: number // 层数
  temperature: number // 温控类型：1-常温 2-阴凉 3-冷藏 4-冷冻
  capacity?: number // 最大容量
  usedCapacity?: number // 已占用容量
  status: number // 开启状态：0-启用 1-停用
  remark?: string // 备注
  createTime?: Date // 创建时间
}

// ERP 仓库库位 API
export const WarehouseLocationApi = {
  // 查询库位分页
  getWarehouseLocationPage: async (params: any) => {
    return await request.get({ url: `/erp/warehouse-location/page`, params })
  },

  // 查询库位详情
  getWarehouseLocation: async (id: number) => {
    return await request.get({ url: `/erp/warehouse-location/get?id=` + id })
  },

  // 新增库位
  createWarehouseLocation: async (data: WarehouseLocationVO) => {
    return await request.post({ url: `/erp/warehouse-location/create`, data })
  },

  // 修改库位
  updateWarehouseLocation: async (data: WarehouseLocationVO) => {
    return await request.put({ url: `/erp/warehouse-location/update`, data })
  },

  // 删除库位
  deleteWarehouseLocation: async (id: number) => {
    return await request.delete({ url: `/erp/warehouse-location/delete?id=` + id })
  },

  // 获得仓库下的库位精简列表
  getWarehouseLocationSimpleList: async (warehouseId: number) => {
    return await request.get({ url: `/erp/warehouse-location/simple-list`, params: { warehouseId } })
  },

  // 导出库位 Excel
  exportWarehouseLocation: async (params) => {
    return await request.download({ url: `/erp/warehouse-location/export-excel`, params })
  }
}
