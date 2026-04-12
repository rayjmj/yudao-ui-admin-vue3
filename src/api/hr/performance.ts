import request from '@/config/axios'

// ===== 绩效方案 =====
export interface PerformanceSchemeVO {
  id: number
  name: string
  applyPostIds: string
  periodType: number
  status: number
  remark: string
  createTime: Date
}

export interface PerformanceIndicatorVO {
  id: number
  schemeId: number
  name: string
  indicatorType: number
  dataSource: string
  weight: number
  targetValue: number
  scoringRule: string
  sort: number
}

export const PerformanceSchemeApi = {
  getPage: async (params: any) => {
    return await request.get({ url: '/system/hr-performance/scheme/page', params })
  },
  get: async (id: number) => {
    return await request.get({ url: '/system/hr-performance/scheme/get?id=' + id })
  },
  create: async (data: PerformanceSchemeVO) => {
    return await request.post({ url: '/system/hr-performance/scheme/create', data })
  },
  update: async (data: PerformanceSchemeVO) => {
    return await request.put({ url: '/system/hr-performance/scheme/update', data })
  },
  delete: async (id: number) => {
    return await request.delete({ url: '/system/hr-performance/scheme/delete?id=' + id })
  },
  getIndicatorList: async (schemeId: number) => {
    return await request.get({ url: '/system/hr-performance/indicator/list?schemeId=' + schemeId })
  }
}

// ===== 绩效评分 =====
export interface PerformanceScoreVO {
  id: number
  schemeId: number
  userId: number
  periodValue: string
  totalScore: number
  grade: string
  selfComment: string
  managerComment: string
  processInstanceId: string
  status: number
  createTime: Date
}

export interface PerformanceScoreItemVO {
  id: number
  scoreId: number
  indicatorId: number
  actualValue: number
  score: number
  comment: string
}

export const PerformanceScoreApi = {
  getPage: async (params: any) => {
    return await request.get({ url: '/system/hr-performance/score/page', params })
  },
  get: async (id: number) => {
    return await request.get({ url: '/system/hr-performance/score/get?id=' + id })
  },
  create: async (data: PerformanceScoreVO) => {
    return await request.post({ url: '/system/hr-performance/score/create', data })
  },
  update: async (data: PerformanceScoreVO) => {
    return await request.put({ url: '/system/hr-performance/score/update', data })
  },
  delete: async (id: number) => {
    return await request.delete({ url: '/system/hr-performance/score/delete?id=' + id })
  },
  getScoreItemList: async (scoreId: number) => {
    return await request.get({ url: '/system/hr-performance/score-item/list?scoreId=' + scoreId })
  }
}
