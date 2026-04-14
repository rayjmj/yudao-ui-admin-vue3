import request from '@/config/axios'

/** 发票 OCR 识别结果（与 InvoiceVO 同构，方便直接回填） */
export interface InvoiceOcrResultVO {
  invoiceType?: number // 1=销项, 2=进项, 3=费用
  invoiceCode?: string // 发票代码
  invoiceNumber?: string // 发票号码
  invoiceDate?: string // 开票日期
  buyerName?: string // 购方名称
  buyerTaxNo?: string // 购方税号
  sellerName?: string // 销方名称
  sellerTaxNo?: string // 销方税号
  totalAmount?: number // 价税合计
  taxExclusiveAmount?: number // 不含税金额
  taxAmount?: number // 税额
  taxRate?: number // 税率
  fileUrl?: string // 原始图片/文件 URL（已上传至文件服务）
  confidence?: number // 识别置信度 0-100
  rawItems?: InvoiceOcrLineItem[] // 发票明细行（如有）
}

/** 发票明细行 OCR 结果 */
export interface InvoiceOcrLineItem {
  name: string // 货物/服务名称
  quantity: number // 数量
  unitPrice: number // 单价
  amount: number // 金额
  taxRate: number // 税率
  taxAmount: number // 税额
}

/** 上传发票图片并 OCR 识别（统一走 AI 模块，复用 apiKey 管理） */
export const InvoiceOcrApi = {
  /** 上传发票图片，OCR 识别并返回结构化数据 */
  parseFile: async (data: FormData): Promise<InvoiceOcrResultVO> => {
    return await request.upload({ url: '/ai/ocr/parse-invoice', data })
  }
}
