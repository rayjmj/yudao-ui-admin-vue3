import request from '@/config/axios'

/** 收据/票据 OCR 识别结果（与 BpmOaExpenseItemVO 同构，方便直接回填） */
export interface ReceiptOcrResultVO {
  expenseDate?: string // 消费日期（YYYY-MM-DD）
  category?: string // 费用类别
  amount?: number // 金额
  invoiceNo?: string // 发票号（如有）
  invoiceType?: number // 发票类型（如有）
  taxAmount?: number // 税额（如有）
  remark?: string // 备注/摘要
  fileUrl?: string // 原始图片 URL（已上传至文件服务）
  confidence?: number // 识别置信度 0-100
}

/** 费用收据 OCR API（统一走 AI 模块，复用 apiKey 管理） */
export const ExpenseOcrApi = {
  /** 上传单张收据图片，OCR 识别并返回结构化数据 */
  parseFile: async (data: FormData): Promise<ReceiptOcrResultVO> => {
    return await request.upload({ url: '/ai/ocr/parse-receipt', data })
  },

  /** 批量上传收据图片，OCR 识别并返回多条结构化数据 */
  parseBatchFiles: async (data: FormData): Promise<ReceiptOcrResultVO[]> => {
    return await request.upload({ url: '/ai/ocr/parse-receipt-batch', data })
  }
}
