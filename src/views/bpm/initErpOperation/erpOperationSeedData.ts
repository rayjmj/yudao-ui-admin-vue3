/**
 * ERP运营审批流程种子数据
 * 包含：开票申请、质检审批、产品调价、采购需求、采购订单、预算审批、销售订单审批
 */
import type { FormVO } from '@/api/bpm/form'

const COMMON_STATUS_ENABLE = 0

export const ERP_OPERATION_CATEGORY = {
  name: 'ERP运营审批',
  nameI18n: '{"zh":"ERP运营审批","en":"ERP Operations","ja":"ERP運営審批"}',
  code: 'erp_operation',
  status: COMMON_STATUS_ENABLE,
  sort: 50
}

const MIN_FORM_CONF = JSON.stringify({
  form: { labelWidth: '120px', size: 'default' },
  submitBtn: false,
  resetBtn: false
})

export type RuleI18n = {
  titleI18n?: { zh: string; en: string; ja: string }
  placeholderI18n?: { zh: string; en: string; ja: string }
  optionsLabelI18n?: Record<string, { zh: string; en: string; ja: string }>
}

function rule(
  type: string, field: string, title: string,
  opts: { required?: boolean; placeholder?: string; type?: string; options?: { label: string; value: string }[] } = {},
  i18n?: RuleI18n
) {
  const r: Record<string, unknown> = {
    type: type.startsWith('el-') ? type : `el-${type}`,
    field, title,
    value: opts.type === 'textarea' ? '' : (opts.options?.[0]?.value ?? ''),
    props: { placeholder: opts.placeholder ?? `请输入${title}` }
  }
  if (i18n?.titleI18n) r.titleI18n = i18n.titleI18n
  if (i18n?.placeholderI18n && r.props) (r.props as Record<string, unknown>).placeholderI18n = i18n.placeholderI18n
  if (opts.required) r.validate = [{ required: true, message: `请填写${title}` }]
  if (opts.type === 'textarea') (r.props as Record<string, string>).type = 'textarea'
  if (opts.options?.length) {
    const options = opts.options.map((opt) => {
      const row: Record<string, unknown> = { label: opt.label, value: opt.value }
      if (i18n?.optionsLabelI18n?.[opt.value]) row.labelI18n = i18n.optionsLabelI18n[opt.value]
      return row
    })
    ;(r.props as Record<string, unknown>).options = options
  }
  return JSON.stringify(r)
}

export const ERP_OPERATION_FORMS: Omit<FormVO, 'id' | 'createTime'>[] = [
  // ===== 0: 开票申请 =====
  {
    name: '开票申请',
    conf: MIN_FORM_CONF,
    fields: [
      rule('input', 'customerName', '客户名称', { required: true, placeholder: '请输入客户名称' }, { titleI18n: { zh: '客户名称', en: 'Customer Name', ja: '顧客名' }, placeholderI18n: { zh: '请输入客户名称', en: 'Enter customer name', ja: '顧客名を入力' } }),
      rule('input', 'orderNo', '关联订单号', { required: true, placeholder: '请输入订单号' }, { titleI18n: { zh: '关联订单号', en: 'Order No.', ja: '関連注文番号' }, placeholderI18n: { zh: '请输入订单号', en: 'Enter order number', ja: '注文番号を入力' } }),
      rule('input-number', 'invoiceAmount', '开票金额(元)', { required: true, placeholder: '请输入开票金额' }, { titleI18n: { zh: '开票金额(元)', en: 'Invoice Amount (CNY)', ja: '請求金額（元）' }, placeholderI18n: { zh: '请输入开票金额', en: 'Enter invoice amount', ja: '請求金額を入力' } }),
      rule('select', 'invoiceType', '发票类型', {
        required: true,
        options: [
          { label: '增值税专用发票', value: '1' },
          { label: '增值税普通发票', value: '2' },
          { label: '电子发票', value: '3' }
        ]
      }, {
        titleI18n: { zh: '发票类型', en: 'Invoice Type', ja: '請求書種別' },
        placeholderI18n: { zh: '请选择', en: 'Please select', ja: '選択してください' },
        optionsLabelI18n: {
          '1': { zh: '增值税专用发票', en: 'VAT Special Invoice', ja: '増値税専用発票' },
          '2': { zh: '增值税普通发票', en: 'VAT General Invoice', ja: '増値税普通発票' },
          '3': { zh: '电子发票', en: 'Electronic Invoice', ja: '電子発票' }
        }
      }),
      rule('input', 'invoiceTitle', '发票抬头', { required: true, placeholder: '请输入发票抬头' }, { titleI18n: { zh: '发票抬头', en: 'Invoice Title', ja: '請求書宛名' }, placeholderI18n: { zh: '请输入发票抬头', en: 'Enter invoice title', ja: '宛名を入力' } }),
      rule('input', 'taxNo', '税号', { required: true, placeholder: '请输入纳税人识别号' }, { titleI18n: { zh: '税号', en: 'Tax ID', ja: '納税者番号' }, placeholderI18n: { zh: '请输入纳税人识别号', en: 'Enter tax ID number', ja: '納税者番号を入力' } }),
      rule('input', 'remark', '备注', { placeholder: '选填' }, { titleI18n: { zh: '备注', en: 'Remark', ja: '備考' }, placeholderI18n: { zh: '选填', en: 'Optional', ja: '任意' } })
    ],
    status: COMMON_STATUS_ENABLE,
    remark: 'ERP运营-开票申请'
  },
  // ===== 1: 质检审批 =====
  {
    name: '质检审批',
    conf: MIN_FORM_CONF,
    fields: [
      rule('input', 'inspectionNo', '检验单号', { required: true, placeholder: '请输入检验单号' }, { titleI18n: { zh: '检验单号', en: 'Inspection No.', ja: '検査番号' }, placeholderI18n: { zh: '请输入检验单号', en: 'Enter inspection number', ja: '検査番号を入力' } }),
      rule('input', 'productName', '产品名称', { required: true, placeholder: '请输入产品名称' }, { titleI18n: { zh: '产品名称', en: 'Product Name', ja: '製品名' }, placeholderI18n: { zh: '请输入产品名称', en: 'Enter product name', ja: '製品名を入力' } }),
      rule('input', 'batchNo', '批次号', { required: true, placeholder: '请输入批次号' }, { titleI18n: { zh: '批次号', en: 'Batch No.', ja: 'ロット番号' }, placeholderI18n: { zh: '请输入批次号', en: 'Enter batch number', ja: 'ロット番号を入力' } }),
      rule('select', 'inspectionType', '检验类型', {
        required: true,
        options: [
          { label: '来料检(IQC)', value: '1' },
          { label: '过程检(IPQC)', value: '2' },
          { label: '出货检(OQC)', value: '3' }
        ]
      }, {
        titleI18n: { zh: '检验类型', en: 'Inspection Type', ja: '検査種別' },
        placeholderI18n: { zh: '请选择', en: 'Please select', ja: '選択してください' },
        optionsLabelI18n: {
          '1': { zh: '来料检(IQC)', en: 'Incoming (IQC)', ja: '受入検査(IQC)' },
          '2': { zh: '过程检(IPQC)', en: 'In-process (IPQC)', ja: '工程検査(IPQC)' },
          '3': { zh: '出货检(OQC)', en: 'Outgoing (OQC)', ja: '出荷検査(OQC)' }
        }
      }),
      rule('select', 'result', '检验结果', {
        required: true,
        options: [
          { label: '合格', value: '1' },
          { label: '不合格', value: '2' },
          { label: '让步接受', value: '3' }
        ]
      }, {
        titleI18n: { zh: '检验结果', en: 'Result', ja: '検査結果' },
        placeholderI18n: { zh: '请选择', en: 'Please select', ja: '選択してください' },
        optionsLabelI18n: {
          '1': { zh: '合格', en: 'Pass', ja: '合格' },
          '2': { zh: '不合格', en: 'Fail', ja: '不合格' },
          '3': { zh: '让步接受', en: 'Concession', ja: '特採' }
        }
      }),
      rule('input', 'remark', '检验说明', { type: 'textarea', placeholder: '请输入检验说明' }, { titleI18n: { zh: '检验说明', en: 'Inspection Notes', ja: '検査説明' }, placeholderI18n: { zh: '请输入检验说明', en: 'Enter inspection notes', ja: '検査説明を入力' } })
    ],
    status: COMMON_STATUS_ENABLE,
    remark: 'ERP运营-质检审批'
  },
  // ===== 2: 产品调价审批 =====
  {
    name: '产品调价审批',
    conf: MIN_FORM_CONF,
    fields: [
      rule('input', 'productName', '产品名称', { required: true, placeholder: '请输入产品名称' }, { titleI18n: { zh: '产品名称', en: 'Product Name', ja: '製品名' }, placeholderI18n: { zh: '请输入产品名称', en: 'Enter product name', ja: '製品名を入力' } }),
      rule('input', 'productCode', '产品编码', { required: true, placeholder: '请输入产品编码' }, { titleI18n: { zh: '产品编码', en: 'Product Code', ja: '製品コード' }, placeholderI18n: { zh: '请输入产品编码', en: 'Enter product code', ja: '製品コードを入力' } }),
      rule('select', 'adjustType', '调价类型', {
        required: true,
        options: [
          { label: '销售价调整', value: '1' },
          { label: '采购价调整', value: '2' },
          { label: '出厂价调整', value: '3' }
        ]
      }, {
        titleI18n: { zh: '调价类型', en: 'Adjustment Type', ja: '価格調整種別' },
        placeholderI18n: { zh: '请选择', en: 'Please select', ja: '選択してください' },
        optionsLabelI18n: {
          '1': { zh: '销售价调整', en: 'Sales Price', ja: '販売価格' },
          '2': { zh: '采购价调整', en: 'Purchase Price', ja: '仕入価格' },
          '3': { zh: '出厂价调整', en: 'Factory Price', ja: '出荷価格' }
        }
      }),
      rule('input-number', 'currentPrice', '现价格(元)', { required: true, placeholder: '请输入当前价格' }, { titleI18n: { zh: '现价格(元)', en: 'Current Price (CNY)', ja: '現価格（元）' }, placeholderI18n: { zh: '请输入当前价格', en: 'Enter current price', ja: '現価格を入力' } }),
      rule('input-number', 'proposedPrice', '调整后价格(元)', { required: true, placeholder: '请输入调整后价格' }, { titleI18n: { zh: '调整后价格(元)', en: 'Proposed Price (CNY)', ja: '調整後価格（元）' }, placeholderI18n: { zh: '请输入调整后价格', en: 'Enter proposed price', ja: '調整後価格を入力' } }),
      rule('date-picker', 'effectiveDate', '生效日期', { required: true, placeholder: '选择生效日期' }, { titleI18n: { zh: '生效日期', en: 'Effective Date', ja: '発効日' }, placeholderI18n: { zh: '选择生效日期', en: 'Select effective date', ja: '発効日を選択' } }),
      rule('input', 'reason', '调价原因', { required: true, type: 'textarea', placeholder: '请输入调价原因' }, { titleI18n: { zh: '调价原因', en: 'Reason', ja: '調整理由' }, placeholderI18n: { zh: '请输入调价原因', en: 'Enter reason', ja: '理由を入力' } })
    ],
    status: COMMON_STATUS_ENABLE,
    remark: 'ERP运营-产品调价'
  },
  // ===== 3: 采购需求审批 =====
  {
    name: '采购需求审批',
    conf: MIN_FORM_CONF,
    fields: [
      rule('input', 'requirementNo', '需求单号', { required: true, placeholder: '请输入需求单号' }, { titleI18n: { zh: '需求单号', en: 'Requirement No.', ja: '要求番号' }, placeholderI18n: { zh: '请输入需求单号', en: 'Enter requirement number', ja: '要求番号を入力' } }),
      rule('input', 'deptName', '需求部门', { required: true, placeholder: '请输入需求部门' }, { titleI18n: { zh: '需求部门', en: 'Department', ja: '要求部署' }, placeholderI18n: { zh: '请输入需求部门', en: 'Enter department', ja: '部署を入力' } }),
      rule('input', 'productName', '物料名称', { required: true, placeholder: '请输入物料名称' }, { titleI18n: { zh: '物料名称', en: 'Material Name', ja: '資材名' }, placeholderI18n: { zh: '请输入物料名称', en: 'Enter material name', ja: '資材名を入力' } }),
      rule('input', 'specification', '规格型号', { placeholder: '请输入规格型号' }, { titleI18n: { zh: '规格型号', en: 'Specification', ja: '仕様型番' }, placeholderI18n: { zh: '请输入规格型号', en: 'Enter specification', ja: '仕様を入力' } }),
      rule('input-number', 'quantity', '需求数量', { required: true, placeholder: '请输入需求数量' }, { titleI18n: { zh: '需求数量', en: 'Quantity', ja: '数量' }, placeholderI18n: { zh: '请输入需求数量', en: 'Enter quantity', ja: '数量を入力' } }),
      rule('input', 'unit', '单位', { placeholder: '如：台/个/箱' }, { titleI18n: { zh: '单位', en: 'Unit', ja: '単位' }, placeholderI18n: { zh: '如：台/个/箱', en: 'e.g. pcs/box', ja: '例：台/個/箱' } }),
      rule('select', 'urgencyLevel', '紧急程度', {
        required: true,
        options: [
          { label: '一般', value: '1' },
          { label: '紧急', value: '2' },
          { label: '特急', value: '3' }
        ]
      }, {
        titleI18n: { zh: '紧急程度', en: 'Urgency', ja: '緊急度' },
        placeholderI18n: { zh: '请选择', en: 'Please select', ja: '選択してください' },
        optionsLabelI18n: {
          '1': { zh: '一般', en: 'Normal', ja: '通常' },
          '2': { zh: '紧急', en: 'Urgent', ja: '緊急' },
          '3': { zh: '特急', en: 'Critical', ja: '至急' }
        }
      }),
      rule('date-picker', 'expectedDate', '期望到货日', { required: true, placeholder: '选择期望到货日期' }, { titleI18n: { zh: '期望到货日', en: 'Expected Delivery', ja: '希望納期' }, placeholderI18n: { zh: '选择期望到货日期', en: 'Select expected date', ja: '希望日を選択' } }),
      rule('input', 'reason', '采购原因', { required: true, type: 'textarea', placeholder: '请输入采购原因' }, { titleI18n: { zh: '采购原因', en: 'Reason', ja: '購買理由' }, placeholderI18n: { zh: '请输入采购原因', en: 'Enter reason', ja: '理由を入力' } })
    ],
    status: COMMON_STATUS_ENABLE,
    remark: 'ERP运营-采购需求'
  },
  // ===== 4: 采购订单审批 =====
  {
    name: '采购订单审批',
    conf: MIN_FORM_CONF,
    fields: [
      rule('input', 'orderNo', '采购订单号', { required: true, placeholder: '请输入采购订单号' }, { titleI18n: { zh: '采购订单号', en: 'PO Number', ja: '発注番号' }, placeholderI18n: { zh: '请输入采购订单号', en: 'Enter PO number', ja: '発注番号を入力' } }),
      rule('input', 'supplierName', '供应商', { required: true, placeholder: '请输入供应商名称' }, { titleI18n: { zh: '供应商', en: 'Supplier', ja: '仕入先' }, placeholderI18n: { zh: '请输入供应商名称', en: 'Enter supplier name', ja: '仕入先を入力' } }),
      rule('input', 'productSummary', '采购物料摘要', { required: true, placeholder: '请输入采购物料摘要' }, { titleI18n: { zh: '采购物料摘要', en: 'Material Summary', ja: '資材概要' }, placeholderI18n: { zh: '请输入采购物料摘要', en: 'Enter material summary', ja: '資材概要を入力' } }),
      rule('input-number', 'totalQuantity', '总数量', { required: true, placeholder: '请输入总数量' }, { titleI18n: { zh: '总数量', en: 'Total Qty', ja: '総数量' }, placeholderI18n: { zh: '请输入总数量', en: 'Enter total quantity', ja: '総数量を入力' } }),
      rule('input-number', 'totalAmount', '订单总额(元)', { required: true, placeholder: '请输入订单总额' }, { titleI18n: { zh: '订单总额(元)', en: 'Total Amount (CNY)', ja: '合計金額（元）' }, placeholderI18n: { zh: '请输入订单总额', en: 'Enter total amount', ja: '合計金額を入力' } }),
      rule('select', 'paymentMethod', '付款方式', {
        required: true,
        options: [
          { label: '预付全款', value: '1' },
          { label: '货到付款', value: '2' },
          { label: '分期付款', value: '3' },
          { label: '月结', value: '4' }
        ]
      }, {
        titleI18n: { zh: '付款方式', en: 'Payment Method', ja: '支払方法' },
        placeholderI18n: { zh: '请选择', en: 'Please select', ja: '選択してください' },
        optionsLabelI18n: {
          '1': { zh: '预付全款', en: 'Prepaid', ja: '全額前払い' },
          '2': { zh: '货到付款', en: 'COD', ja: '着払い' },
          '3': { zh: '分期付款', en: 'Installment', ja: '分割払い' },
          '4': { zh: '月结', en: 'Monthly Settlement', ja: '月次決済' }
        }
      }),
      rule('date-picker', 'deliveryDate', '交货日期', { required: true, placeholder: '选择交货日期' }, { titleI18n: { zh: '交货日期', en: 'Delivery Date', ja: '納期' }, placeholderI18n: { zh: '选择交货日期', en: 'Select delivery date', ja: '納期を選択' } }),
      rule('input', 'remark', '备注', { placeholder: '选填' }, { titleI18n: { zh: '备注', en: 'Remark', ja: '備考' }, placeholderI18n: { zh: '选填', en: 'Optional', ja: '任意' } })
    ],
    status: COMMON_STATUS_ENABLE,
    remark: 'ERP运营-采购订单'
  },
  // ===== 5: 预算审批 =====
  {
    name: '预算审批',
    conf: MIN_FORM_CONF,
    fields: [
      rule('input', 'budgetName', '预算名称', { required: true, placeholder: '请输入预算名称' }, { titleI18n: { zh: '预算名称', en: 'Budget Name', ja: '予算名' }, placeholderI18n: { zh: '请输入预算名称', en: 'Enter budget name', ja: '予算名を入力' } }),
      rule('input', 'deptName', '申请部门', { required: true, placeholder: '请输入申请部门' }, { titleI18n: { zh: '申请部门', en: 'Department', ja: '申請部署' }, placeholderI18n: { zh: '请输入申请部门', en: 'Enter department', ja: '部署を入力' } }),
      rule('select', 'budgetType', '预算类别', {
        required: true,
        options: [
          { label: '项目预算', value: '1' },
          { label: '部门预算', value: '2' },
          { label: '专项预算', value: '3' },
          { label: '追加预算', value: '4' }
        ]
      }, {
        titleI18n: { zh: '预算类别', en: 'Budget Type', ja: '予算種別' },
        placeholderI18n: { zh: '请选择', en: 'Please select', ja: '選択してください' },
        optionsLabelI18n: {
          '1': { zh: '项目预算', en: 'Project Budget', ja: 'プロジェクト予算' },
          '2': { zh: '部门预算', en: 'Dept Budget', ja: '部門予算' },
          '3': { zh: '专项预算', en: 'Special Budget', ja: '特別予算' },
          '4': { zh: '追加预算', en: 'Additional Budget', ja: '追加予算' }
        }
      }),
      rule('input', 'budgetPeriod', '预算期间', { required: true, placeholder: '如：2026-Q2 或 2026年度' }, { titleI18n: { zh: '预算期间', en: 'Budget Period', ja: '予算期間' }, placeholderI18n: { zh: '如：2026-Q2 或 2026年度', en: 'e.g. 2026-Q2', ja: '例：2026-Q2' } }),
      rule('input-number', 'budgetAmount', '预算金额(元)', { required: true, placeholder: '请输入预算金额' }, { titleI18n: { zh: '预算金额(元)', en: 'Budget Amount (CNY)', ja: '予算金額（元）' }, placeholderI18n: { zh: '请输入预算金额', en: 'Enter budget amount', ja: '予算金額を入力' } }),
      rule('input', 'budgetItems', '预算明细', { required: true, type: 'textarea', placeholder: '请输入预算使用明细' }, { titleI18n: { zh: '预算明细', en: 'Budget Items', ja: '予算明細' }, placeholderI18n: { zh: '请输入预算使用明细', en: 'Enter budget items', ja: '予算明細を入力' } }),
      rule('input', 'remark', '备注', { placeholder: '选填' }, { titleI18n: { zh: '备注', en: 'Remark', ja: '備考' }, placeholderI18n: { zh: '选填', en: 'Optional', ja: '任意' } })
    ],
    status: COMMON_STATUS_ENABLE,
    remark: 'ERP运营-预算审批'
  },
  // ===== 6: 销售订单审批 =====
  {
    name: '销售订单审批',
    conf: MIN_FORM_CONF,
    fields: [
      rule('input', 'orderNo', '销售订单号', { required: true, placeholder: '请输入销售订单号' }, { titleI18n: { zh: '销售订单号', en: 'SO Number', ja: '受注番号' }, placeholderI18n: { zh: '请输入销售订单号', en: 'Enter SO number', ja: '受注番号を入力' } }),
      rule('input', 'customerName', '客户名称', { required: true, placeholder: '请输入客户名称' }, { titleI18n: { zh: '客户名称', en: 'Customer Name', ja: '顧客名' }, placeholderI18n: { zh: '请输入客户名称', en: 'Enter customer name', ja: '顧客名を入力' } }),
      rule('input', 'productSummary', '产品摘要', { required: true, placeholder: '请输入产品摘要' }, { titleI18n: { zh: '产品摘要', en: 'Product Summary', ja: '製品概要' }, placeholderI18n: { zh: '请输入产品摘要', en: 'Enter product summary', ja: '製品概要を入力' } }),
      rule('input-number', 'totalQuantity', '总数量', { required: true, placeholder: '请输入总数量' }, { titleI18n: { zh: '总数量', en: 'Total Qty', ja: '総数量' }, placeholderI18n: { zh: '请输入总数量', en: 'Enter total quantity', ja: '総数量を入力' } }),
      rule('input-number', 'totalAmount', '订单总额(元)', { required: true, placeholder: '请输入订单总额' }, { titleI18n: { zh: '订单总额(元)', en: 'Total Amount (CNY)', ja: '合計金額（元）' }, placeholderI18n: { zh: '请输入订单总额', en: 'Enter total amount', ja: '合計金額を入力' } }),
      rule('input-number', 'discountRate', '折扣率(%)', { placeholder: '如：95 表示95折' }, { titleI18n: { zh: '折扣率(%)', en: 'Discount Rate (%)', ja: '割引率（%）' }, placeholderI18n: { zh: '如：95 表示95折', en: 'e.g. 95 means 95%', ja: '例：95は5%引き' } }),
      rule('input-number', 'finalAmount', '成交金额(元)', { required: true, placeholder: '请输入成交金额' }, { titleI18n: { zh: '成交金额(元)', en: 'Final Amount (CNY)', ja: '成約金額（元）' }, placeholderI18n: { zh: '请输入成交金额', en: 'Enter final amount', ja: '成約金額を入力' } }),
      rule('select', 'paymentTerms', '付款条件', {
        required: true,
        options: [
          { label: '款到发货', value: '1' },
          { label: '货到付款', value: '2' },
          { label: '30天账期', value: '3' },
          { label: '60天账期', value: '4' },
          { label: '90天账期', value: '5' }
        ]
      }, {
        titleI18n: { zh: '付款条件', en: 'Payment Terms', ja: '支払条件' },
        placeholderI18n: { zh: '请选择', en: 'Please select', ja: '選択してください' },
        optionsLabelI18n: {
          '1': { zh: '款到发货', en: 'Prepaid', ja: '前払い' },
          '2': { zh: '货到付款', en: 'COD', ja: '着払い' },
          '3': { zh: '30天账期', en: 'Net 30', ja: '30日支払い' },
          '4': { zh: '60天账期', en: 'Net 60', ja: '60日支払い' },
          '5': { zh: '90天账期', en: 'Net 90', ja: '90日支払い' }
        }
      }),
      rule('date-picker', 'deliveryDate', '交货日期', { required: true, placeholder: '选择交货日期' }, { titleI18n: { zh: '交货日期', en: 'Delivery Date', ja: '納期' }, placeholderI18n: { zh: '选择交货日期', en: 'Select delivery date', ja: '納期を選択' } }),
      rule('input', 'remark', '备注', { placeholder: '选填' }, { titleI18n: { zh: '备注', en: 'Remark', ja: '備考' }, placeholderI18n: { zh: '选填', en: 'Optional', ja: '任意' } })
    ],
    status: COMMON_STATUS_ENABLE,
    remark: 'ERP运营-销售订单'
  }
]

export const ERP_OPERATION_MODELS = [
  { key: 'erp_invoice_apply', name: '开票申请', formIndex: 0,
    nameI18n: '{"zh":"开票申请","en":"Invoice Application","ja":"請求書申請"}',
    descriptionI18n: '{"zh":"ERP运营-开票申请审批","en":"ERP - Invoice Application","ja":"ERP運営-請求書申請"}' },
  { key: 'erp_quality_inspection', name: '质检审批', formIndex: 1,
    nameI18n: '{"zh":"质检审批","en":"Quality Inspection","ja":"品質検査"}',
    descriptionI18n: '{"zh":"ERP运营-质检审批","en":"ERP - Quality Inspection","ja":"ERP運営-品質検査"}' },
  { key: 'erp_price_change', name: '产品调价', formIndex: 2,
    nameI18n: '{"zh":"产品调价","en":"Price Change","ja":"価格変更"}',
    descriptionI18n: '{"zh":"ERP运营-产品调价审批","en":"ERP - Price Change","ja":"ERP運営-価格変更"}' },
  { key: 'erp_purchase_requirement', name: '采购需求', formIndex: 3,
    nameI18n: '{"zh":"采购需求","en":"Purchase Requirement","ja":"購買要求"}',
    descriptionI18n: '{"zh":"ERP运营-采购需求审批","en":"ERP - Purchase Requirement","ja":"ERP運営-購買要求"}' },
  { key: 'erp_purchase_order', name: '采购订单', formIndex: 4,
    nameI18n: '{"zh":"采购订单","en":"Purchase Order","ja":"発注書"}',
    descriptionI18n: '{"zh":"ERP运营-采购订单审批","en":"ERP - Purchase Order","ja":"ERP運営-発注書"}' },
  { key: 'erp_budget', name: '预算审批', formIndex: 5,
    nameI18n: '{"zh":"预算审批","en":"Budget Approval","ja":"予算承認"}',
    descriptionI18n: '{"zh":"ERP运营-预算审批","en":"ERP - Budget Approval","ja":"ERP運営-予算承認"}' },
  { key: 'erp_sale_order', name: '销售订单', formIndex: 6,
    nameI18n: '{"zh":"销售订单","en":"Sales Order","ja":"受注書"}',
    descriptionI18n: '{"zh":"ERP运营-销售订单审批","en":"ERP - Sales Order","ja":"ERP運営-受注書"}' }
]

const CANDIDATE_STRATEGY_START_USER_MULTI_LEVEL_DEPT_LEADER = 38
const DEPT_LEADER_LEVEL = 5
const ERP_TASK_LISTENER_BEAN = 'bpmErpOperationApprovalTaskListener'

export function getMinimalBpmnXml(processKey: string, processName: string, formId: number): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL" xmlns:bpmndi="http://www.omg.org/spec/BPMN/20100524/DI" xmlns:dc="http://www.omg.org/spec/DD/20100524/DC" xmlns:di="http://www.omg.org/spec/DD/20100524/DI" xmlns:flowable="http://flowable.org/bpmn" id="Definitions_1" targetNamespace="http://flowable.org/bpmn">
  <bpmn:process id="${processKey}" name="${processName}" isExecutable="true">
    <bpmn:startEvent id="StartEvent_1" name="开始"/>
    <bpmn:userTask id="UserTask_1" name="审批" flowable:formKey="${formId}" flowable:candidateStrategy="${CANDIDATE_STRATEGY_START_USER_MULTI_LEVEL_DEPT_LEADER}" flowable:candidateParam="${DEPT_LEADER_LEVEL}">
      <bpmn:extensionElements>
        <flowable:CandidateStrategy>${CANDIDATE_STRATEGY_START_USER_MULTI_LEVEL_DEPT_LEADER}</flowable:CandidateStrategy>
        <flowable:CandidateParam>${DEPT_LEADER_LEVEL}</flowable:CandidateParam>
        <flowable:taskListener event="complete" delegateExpression="\${${ERP_TASK_LISTENER_BEAN}}" id="erpOperationWriteBackListener"/>
      </bpmn:extensionElements>
    </bpmn:userTask>
    <bpmn:endEvent id="EndEvent_1" name="结束"/>
    <bpmn:sequenceFlow id="Flow_1" sourceRef="StartEvent_1" targetRef="UserTask_1"/>
    <bpmn:sequenceFlow id="Flow_2" sourceRef="UserTask_1" targetRef="EndEvent_1"/>
  </bpmn:process>
  <bpmndi:BPMNDiagram id="BPMNDiagram_1">
    <bpmndi:BPMNPlane id="BPMNPlane_1" bpmnElement="${processKey}">
      <bpmndi:BPMNShape id="BPMNShape_StartEvent_1" bpmnElement="StartEvent_1">
        <dc:Bounds x="100" y="82" width="36" height="36"/>
      </bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="BPMNShape_UserTask_1" bpmnElement="UserTask_1">
        <dc:Bounds x="200" y="100" width="100" height="80"/>
      </bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="BPMNShape_EndEvent_1" bpmnElement="EndEvent_1">
        <dc:Bounds x="400" y="82" width="36" height="36"/>
      </bpmndi:BPMNShape>
      <bpmndi:BPMNEdge id="BPMNEdge_Flow_1" bpmnElement="Flow_1">
        <di:waypoint x="136" y="100"/>
        <di:waypoint x="200" y="140"/>
      </bpmndi:BPMNEdge>
      <bpmndi:BPMNEdge id="BPMNEdge_Flow_2" bpmnElement="Flow_2">
        <di:waypoint x="300" y="140"/>
        <di:waypoint x="418" y="100"/>
      </bpmndi:BPMNEdge>
    </bpmndi:BPMNPlane>
  </bpmndi:BPMNDiagram>
</bpmn:definitions>`
}
