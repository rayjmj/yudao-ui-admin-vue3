import request from '@/config/axios'

// ========== 科目余额表 ==========
export interface AccountBalanceVO {
  accountId: number
  accountCode: string
  accountName: string
  rootType: number
  balanceDirection: number
  totalDebit: number
  totalCredit: number
  balance: number
  balanceDirectionDisplay: string
}

// ========== 试算平衡表 ==========
export interface TrialBalanceVO {
  accountId: number
  accountCode: string
  accountName: string
  rootType: number
  openingDebit: number
  openingCredit: number
  periodDebit: number
  periodCredit: number
  closingDebit: number
  closingCredit: number
}

// ========== 利润表 ==========
export interface ProfitLossItemVO {
  accountId: number
  accountCode: string
  accountName: string
  accountType: string
  amount: number
}

export interface ProfitLossVO {
  incomeItems: ProfitLossItemVO[]
  expenseItems: ProfitLossItemVO[]
  totalIncome: number
  totalCost: number
  totalExpense: number
  operatingProfit: number
  totalProfit: number
  netProfit: number
}

// ========== 资产负债表 ==========
export interface BalanceSheetItemVO {
  accountId: number
  accountCode: string
  accountName: string
  balance: number
}

export interface BalanceSheetVO {
  assetItems: BalanceSheetItemVO[]
  liabilityItems: BalanceSheetItemVO[]
  equityItems: BalanceSheetItemVO[]
  totalAsset: number
  totalLiability: number
  totalEquity: number
  totalLiabilityAndEquity: number
}

// ========== 现金流量表 ==========
export interface CashFlowItemVO {
  name: string
  amount: number
}

export interface CashFlowVO {
  operatingItems: CashFlowItemVO[]
  investingItems: CashFlowItemVO[]
  financingItems: CashFlowItemVO[]
  netOperating: number
  netInvesting: number
  netFinancing: number
  netCashFlow: number
  openingCash: number
  closingCash: number
}

// ========== 账龄分析 ==========
export interface AgingVO {
  accountId: number
  accountCode: string
  accountName: string
  total: number
  current: number
  days31to60: number
  days61to90: number
  over90: number
}

export const FinanceReportApi = {
  getAccountBalance: async (params: any) => {
    return await request.get({ url: `/erp/finance-report/account-balance`, params })
  },
  getTrialBalance: async (params: any) => {
    return await request.get({ url: `/erp/finance-report/trial-balance`, params })
  },
  getProfitLoss: async (params: any) => {
    return await request.get({ url: `/erp/finance-report/profit-loss`, params })
  },
  getBalanceSheet: async (params: any) => {
    return await request.get({ url: `/erp/finance-report/balance-sheet`, params })
  },
  getCashFlow: async (params: any) => {
    return await request.get({ url: `/erp/finance-report/cash-flow`, params })
  },
  getArAging: async (params: any) => {
    return await request.get({ url: `/erp/finance-report/ar-aging`, params })
  },
  getApAging: async (params: any) => {
    return await request.get({ url: `/erp/finance-report/ap-aging`, params })
  }
}
