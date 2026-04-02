import request from '@/config/axios'

export interface DemoStockVO {
  id: number
  productId: number
  specParams: string
  quantity: number
  locationType: number
  customerId: number
  createTime: Date
}

export const DemoStockApi = {
  getPage: async (params: any) => {
    return await request.get({ url: '/crm/demo/stock/page', params })
  },
  get: async (id: number) => {
    return await request.get({ url: '/crm/demo/stock/get?id=' + id })
  },
  create: async (data: DemoStockVO) => {
    return await request.post({ url: '/crm/demo/stock/create', data })
  },
  update: async (data: DemoStockVO) => {
    return await request.put({ url: '/crm/demo/stock/update', data })
  },
  delete: async (id: number) => {
    return await request.delete({ url: '/crm/demo/stock/delete?id=' + id })
  }
}

export interface DemoRecordVO {
  id: number
  demoStockId: number
  customerId: number
  doctorId: number
  lendDate: string
  returnDate: string
  status: number
  createTime: Date
}

export const DemoRecordApi = {
  getPage: async (params: any) => {
    return await request.get({ url: '/crm/demo/record/page', params })
  },
  get: async (id: number) => {
    return await request.get({ url: '/crm/demo/record/get?id=' + id })
  },
  create: async (data: DemoRecordVO) => {
    return await request.post({ url: '/crm/demo/record/create', data })
  },
  update: async (data: DemoRecordVO) => {
    return await request.put({ url: '/crm/demo/record/update', data })
  },
  delete: async (id: number) => {
    return await request.delete({ url: '/crm/demo/record/delete?id=' + id })
  }
}
