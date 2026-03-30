import request from '@/config/axios'

export interface CurrencyExchangeRateVO {
  id: number
  fromCurrency: string
  toCurrency: string
  exchangeRate: number
  effectiveDate: string
  createTime: string
}

export const CurrencyExchangeApi = {
  getCurrencyExchangePage: async (params: any) => {
    return await request.get({ url: `/erp/currency-exchange/page`, params })
  },
  getCurrencyExchangeList: async (fromCurrency?: string) => {
    return await request.get({ url: `/erp/currency-exchange/list`, params: { fromCurrency } })
  },
  getCurrencyExchange: async (id: number) => {
    return await request.get({ url: `/erp/currency-exchange/get?id=` + id })
  },
  createCurrencyExchange: async (data: CurrencyExchangeRateVO) => {
    return await request.post({ url: `/erp/currency-exchange/create`, data })
  },
  updateCurrencyExchange: async (data: CurrencyExchangeRateVO) => {
    return await request.put({ url: `/erp/currency-exchange/update`, data })
  },
  deleteCurrencyExchange: async (id: number) => {
    return await request.delete({ url: `/erp/currency-exchange/delete?id=` + id })
  }
}
