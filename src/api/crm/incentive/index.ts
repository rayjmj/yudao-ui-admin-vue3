import request from '@/config/axios'

// ===== 销售目标 =====
export interface SalesTargetVO {
  id: number
  dimensionType: number
  dimensionId: number
  productLine: number
  periodType: number
  periodValue: string
  targetAmount: number
  actualAmount: number
  completionRate: number
  remark: string
  createTime: Date
}

export const SalesTargetApi = {
  getPage: async (params: any) => {
    return await request.get({ url: '/crm/incentive/sales-target/page', params })
  },
  get: async (id: number) => {
    return await request.get({ url: '/crm/incentive/sales-target/get?id=' + id })
  },
  create: async (data: SalesTargetVO) => {
    return await request.post({ url: '/crm/incentive/sales-target/create', data })
  },
  update: async (data: SalesTargetVO) => {
    return await request.put({ url: '/crm/incentive/sales-target/update', data })
  },
  delete: async (id: number) => {
    return await request.delete({ url: '/crm/incentive/sales-target/delete?id=' + id })
  }
}

// ===== 提成规则 =====
export interface CommissionRuleVO {
  id: number
  name: string
  applyPostIds: number[]
  ladderRules: string
  baseType: number
  effectiveDate: string
  expiryDate: string
  status: number
  createTime: Date
}

export const CommissionRuleApi = {
  getPage: async (params: any) => {
    return await request.get({ url: '/crm/incentive/commission-rule/page', params })
  },
  get: async (id: number) => {
    return await request.get({ url: '/crm/incentive/commission-rule/get?id=' + id })
  },
  create: async (data: CommissionRuleVO) => {
    return await request.post({ url: '/crm/incentive/commission-rule/create', data })
  },
  update: async (data: CommissionRuleVO) => {
    return await request.put({ url: '/crm/incentive/commission-rule/update', data })
  },
  delete: async (id: number) => {
    return await request.delete({ url: '/crm/incentive/commission-rule/delete?id=' + id })
  }
}

// ===== 提成明细 =====
export interface CommissionRecordVO {
  id: number
  userId: number
  periodValue: string
  ruleId: number
  baseAmount: number
  commissionAmount: number
  processInstanceId: string
  auditStatus: number
  paymentId: number
  paymentStatus: number
  createTime: Date
}

export const CommissionRecordApi = {
  getPage: async (params: any) => {
    return await request.get({ url: '/crm/incentive/commission-record/page', params })
  },
  get: async (id: number) => {
    return await request.get({ url: '/crm/incentive/commission-record/get?id=' + id })
  },
  create: async (data: CommissionRecordVO) => {
    return await request.post({ url: '/crm/incentive/commission-record/create', data })
  },
  update: async (data: CommissionRecordVO) => {
    return await request.put({ url: '/crm/incentive/commission-record/update', data })
  },
  delete: async (id: number) => {
    return await request.delete({ url: '/crm/incentive/commission-record/delete?id=' + id })
  }
}

// ===== 返利政策 =====
export interface RebatePolicyVO {
  id: number
  name: string
  dealerId: number
  dealerLevel: string
  rebateType: number
  ladderRules: string
  effectiveDate: string
  expiryDate: string
  status: number
  createTime: Date
}

export const RebatePolicyApi = {
  getPage: async (params: any) => {
    return await request.get({ url: '/crm/incentive/rebate-policy/page', params })
  },
  get: async (id: number) => {
    return await request.get({ url: '/crm/incentive/rebate-policy/get?id=' + id })
  },
  create: async (data: RebatePolicyVO) => {
    return await request.post({ url: '/crm/incentive/rebate-policy/create', data })
  },
  update: async (data: RebatePolicyVO) => {
    return await request.put({ url: '/crm/incentive/rebate-policy/update', data })
  },
  delete: async (id: number) => {
    return await request.delete({ url: '/crm/incentive/rebate-policy/delete?id=' + id })
  }
}

// ===== 返利核算 =====
export interface RebateRecordVO {
  id: number
  dealerId: number
  policyId: number
  periodValue: string
  purchaseAmount: number
  rebateAmount: number
  processInstanceId: string
  auditStatus: number
  settleType: number
  paymentId: number
  createTime: Date
}

export const RebateRecordApi = {
  getPage: async (params: any) => {
    return await request.get({ url: '/crm/incentive/rebate-record/page', params })
  },
  get: async (id: number) => {
    return await request.get({ url: '/crm/incentive/rebate-record/get?id=' + id })
  },
  create: async (data: RebateRecordVO) => {
    return await request.post({ url: '/crm/incentive/rebate-record/create', data })
  },
  update: async (data: RebateRecordVO) => {
    return await request.put({ url: '/crm/incentive/rebate-record/update', data })
  },
  delete: async (id: number) => {
    return await request.delete({ url: '/crm/incentive/rebate-record/delete?id=' + id })
  }
}
