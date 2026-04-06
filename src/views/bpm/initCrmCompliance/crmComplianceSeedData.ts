/**
 * CRM合规审批流程种子数据
 * 包含：不良事件处理、项目报备审批、产品召回审批、质量投诉处理、
 *       学术推广活动、样机借用审批、提成发放审批、经销商返利审批、经销商准入审批
 */
import type { FormVO } from '@/api/bpm/form'

const COMMON_STATUS_ENABLE = 0

export const CRM_COMPLIANCE_CATEGORY = {
  name: 'CRM合规审批',
  nameI18n: '{"zh":"CRM合规审批","en":"CRM Compliance","ja":"CRM合規審批"}',
  code: 'crm_compliance',
  status: COMMON_STATUS_ENABLE,
  sort: 40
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

export const CRM_COMPLIANCE_FORMS: Omit<FormVO, 'id' | 'createTime'>[] = [
  // ===== 0: 不良事件处理 =====
  {
    name: '不良事件处理',
    conf: MIN_FORM_CONF,
    fields: [
      rule('input', 'eventNo', '事件编号', { required: true, placeholder: '请输入事件编号' }, { titleI18n: { zh: '事件编号', en: 'Event No.', ja: '事象番号' }, placeholderI18n: { zh: '请输入事件编号', en: 'Enter event number', ja: '事象番号を入力' } }),
      rule('input', 'productName', '涉及产品', { required: true, placeholder: '请输入产品名称' }, { titleI18n: { zh: '涉及产品', en: 'Product', ja: '対象製品' }, placeholderI18n: { zh: '请输入产品名称', en: 'Enter product name', ja: '製品名を入力' } }),
      rule('input', 'batchNo', '产品批次', { placeholder: '请输入产品批次号' }, { titleI18n: { zh: '产品批次', en: 'Batch No.', ja: 'ロット番号' }, placeholderI18n: { zh: '请输入产品批次号', en: 'Enter batch number', ja: 'ロット番号を入力' } }),
      rule('select', 'severity', '严重程度', { required: true, options: [{ label: '一般', value: '1' }, { label: '严重', value: '2' }, { label: '重大', value: '3' }] }, { titleI18n: { zh: '严重程度', en: 'Severity', ja: '重篤度' }, placeholderI18n: { zh: '请选择', en: 'Please select', ja: '選択してください' }, optionsLabelI18n: { '1': { zh: '一般', en: 'Minor', ja: '軽度' }, '2': { zh: '严重', en: 'Serious', ja: '重度' }, '3': { zh: '重大', en: 'Critical', ja: '重篤' } } }),
      rule('input', 'description', '事件描述', { required: true, type: 'textarea', placeholder: '请详细描述不良事件' }, { titleI18n: { zh: '事件描述', en: 'Description', ja: '事象説明' }, placeholderI18n: { zh: '请详细描述不良事件', en: 'Describe the adverse event in detail', ja: '有害事象を詳しく記述' } }),
      rule('select', 'triggerRecall', '是否触发召回', { required: true, options: [{ label: '否', value: '0' }, { label: '是', value: '1' }] }, { titleI18n: { zh: '是否触发召回', en: 'Trigger Recall', ja: 'リコール要否' }, placeholderI18n: { zh: '请选择', en: 'Please select', ja: '選択してください' }, optionsLabelI18n: { '0': { zh: '否', en: 'No', ja: 'いいえ' }, '1': { zh: '是', en: 'Yes', ja: 'はい' } } }),
      rule('input', 'remark', '备注', { placeholder: '选填' }, { titleI18n: { zh: '备注', en: 'Remark', ja: '備考' }, placeholderI18n: { zh: '选填', en: 'Optional', ja: '任意' } })
    ],
    status: COMMON_STATUS_ENABLE,
    remark: 'CRM合规-不良事件'
  },
  // ===== 1: 项目报备审批 =====
  {
    name: '项目报备审批',
    conf: MIN_FORM_CONF,
    fields: [
      rule('input', 'dealerName', '经销商名称', { required: true, placeholder: '请输入经销商名称' }, { titleI18n: { zh: '经销商名称', en: 'Dealer Name', ja: '代理店名' }, placeholderI18n: { zh: '请输入经销商名称', en: 'Enter dealer name', ja: '代理店名を入力' } }),
      rule('input', 'projectName', '项目名称', { required: true, placeholder: '请输入项目名称' }, { titleI18n: { zh: '项目名称', en: 'Project Name', ja: 'プロジェクト名' }, placeholderI18n: { zh: '请输入项目名称', en: 'Enter project name', ja: 'プロジェクト名を入力' } }),
      rule('input', 'hospitalName', '终端医院', { required: true, placeholder: '请输入医院名称' }, { titleI18n: { zh: '终端医院', en: 'Hospital', ja: '病院名' }, placeholderI18n: { zh: '请输入医院名称', en: 'Enter hospital name', ja: '病院名を入力' } }),
      rule('input', 'productName', '涉及产品', { required: true, placeholder: '请输入产品名称' }, { titleI18n: { zh: '涉及产品', en: 'Product', ja: '対象製品' }, placeholderI18n: { zh: '请输入产品名称', en: 'Enter product name', ja: '製品名を入力' } }),
      rule('input-number', 'expectedAmount', '预计金额(元)', { placeholder: '请输入预计金额' }, { titleI18n: { zh: '预计金额(元)', en: 'Est. Amount (CNY)', ja: '予想金額（元）' }, placeholderI18n: { zh: '请输入预计金额', en: 'Enter estimated amount', ja: '予想金額を入力' } }),
      rule('date-picker', 'validTo', '报备有效期', { required: true, placeholder: '选择有效截止日期' }, { titleI18n: { zh: '报备有效期', en: 'Valid Until', ja: '届出有効期限' }, placeholderI18n: { zh: '选择有效截止日期', en: 'Select expiry date', ja: '有効期限を選択' } }),
      rule('input', 'remark', '备注', { placeholder: '选填' }, { titleI18n: { zh: '备注', en: 'Remark', ja: '備考' }, placeholderI18n: { zh: '选填', en: 'Optional', ja: '任意' } })
    ],
    status: COMMON_STATUS_ENABLE,
    remark: 'CRM合规-项目报备'
  },
  // ===== 2: 产品召回审批 =====
  {
    name: '产品召回审批',
    conf: MIN_FORM_CONF,
    fields: [
      rule('input', 'productName', '召回产品', { required: true, placeholder: '请输入产品名称' }, { titleI18n: { zh: '召回产品', en: 'Product', ja: '対象製品' }, placeholderI18n: { zh: '请输入产品名称', en: 'Enter product name', ja: '製品名を入力' } }),
      rule('input', 'batchNo', '涉及批次', { required: true, placeholder: '请输入批次号' }, { titleI18n: { zh: '涉及批次', en: 'Batch No.', ja: '対象ロット' }, placeholderI18n: { zh: '请输入批次号', en: 'Enter batch number', ja: 'ロット番号を入力' } }),
      rule('select', 'recallLevel', '召回级别', { required: true, options: [{ label: '一级（重大）', value: '1' }, { label: '二级（一般）', value: '2' }, { label: '三级（轻微）', value: '3' }] }, { titleI18n: { zh: '召回级别', en: 'Recall Level', ja: 'リコールレベル' }, placeholderI18n: { zh: '请选择', en: 'Please select', ja: '選択してください' }, optionsLabelI18n: { '1': { zh: '一级（重大）', en: 'Level I (Critical)', ja: '一級（重大）' }, '2': { zh: '二级（一般）', en: 'Level II (General)', ja: '二級（一般）' }, '3': { zh: '三级（轻微）', en: 'Level III (Minor)', ja: '三級（軽微）' } } }),
      rule('input', 'recallReason', '召回原因', { required: true, type: 'textarea', placeholder: '请输入召回原因' }, { titleI18n: { zh: '召回原因', en: 'Recall Reason', ja: 'リコール理由' }, placeholderI18n: { zh: '请输入召回原因', en: 'Enter recall reason', ja: 'リコール理由を入力' } }),
      rule('input', 'recallScope', '召回范围', { required: true, placeholder: '请描述召回范围' }, { titleI18n: { zh: '召回范围', en: 'Recall Scope', ja: 'リコール範囲' }, placeholderI18n: { zh: '请描述召回范围', en: 'Describe recall scope', ja: 'リコール範囲を記述' } }),
      rule('input-number', 'recallCount', '预计召回数量', { placeholder: '请输入预计召回数量' }, { titleI18n: { zh: '预计召回数量', en: 'Est. Recall Qty', ja: '予想回収数' }, placeholderI18n: { zh: '请输入预计召回数量', en: 'Enter estimated quantity', ja: '予想数を入力' } }),
      rule('input', 'remark', '备注', { placeholder: '选填' }, { titleI18n: { zh: '备注', en: 'Remark', ja: '備考' }, placeholderI18n: { zh: '选填', en: 'Optional', ja: '任意' } })
    ],
    status: COMMON_STATUS_ENABLE,
    remark: 'CRM合规-产品召回'
  },
  // ===== 3: 质量投诉处理 =====
  {
    name: '质量投诉处理',
    conf: MIN_FORM_CONF,
    fields: [
      rule('input', 'complaintNo', '投诉编号', { required: true, placeholder: '请输入投诉编号' }, { titleI18n: { zh: '投诉编号', en: 'Complaint No.', ja: '苦情番号' }, placeholderI18n: { zh: '请输入投诉编号', en: 'Enter complaint number', ja: '苦情番号を入力' } }),
      rule('input', 'customerName', '投诉客户', { required: true, placeholder: '请输入客户名称' }, { titleI18n: { zh: '投诉客户', en: 'Customer', ja: '顧客名' }, placeholderI18n: { zh: '请输入客户名称', en: 'Enter customer name', ja: '顧客名を入力' } }),
      rule('input', 'productName', '涉及产品', { required: true, placeholder: '请输入产品名称' }, { titleI18n: { zh: '涉及产品', en: 'Product', ja: '対象製品' }, placeholderI18n: { zh: '请输入产品名称', en: 'Enter product name', ja: '製品名を入力' } }),
      rule('select', 'complaintType', '投诉类型', { required: true, options: [{ label: '产品质量', value: '1' }, { label: '物流损坏', value: '2' }, { label: '包装问题', value: '3' }, { label: '服务投诉', value: '4' }, { label: '其他', value: '5' }] }, { titleI18n: { zh: '投诉类型', en: 'Complaint Type', ja: '苦情種別' }, placeholderI18n: { zh: '请选择', en: 'Please select', ja: '選択してください' }, optionsLabelI18n: { '1': { zh: '产品质量', en: 'Product Quality', ja: '製品品質' }, '2': { zh: '物流损坏', en: 'Shipping Damage', ja: '配送破損' }, '3': { zh: '包装问题', en: 'Packaging Issue', ja: '包装問題' }, '4': { zh: '服务投诉', en: 'Service Complaint', ja: 'サービス苦情' }, '5': { zh: '其他', en: 'Other', ja: 'その他' } } }),
      rule('input', 'description', '投诉描述', { required: true, type: 'textarea', placeholder: '请详细描述投诉内容' }, { titleI18n: { zh: '投诉描述', en: 'Description', ja: '苦情内容' }, placeholderI18n: { zh: '请详细描述投诉内容', en: 'Describe complaint in detail', ja: '苦情内容を詳しく記述' } }),
      rule('input', 'handlingPlan', '处理方案', { type: 'textarea', placeholder: '请输入处理方案' }, { titleI18n: { zh: '处理方案', en: 'Resolution Plan', ja: '対応方針' }, placeholderI18n: { zh: '请输入处理方案', en: 'Enter resolution plan', ja: '対応方針を入力' } }),
      rule('input', 'remark', '备注', { placeholder: '选填' }, { titleI18n: { zh: '备注', en: 'Remark', ja: '備考' }, placeholderI18n: { zh: '选填', en: 'Optional', ja: '任意' } })
    ],
    status: COMMON_STATUS_ENABLE,
    remark: 'CRM合规-质量投诉'
  },
  // ===== 4: 学术推广活动审批 =====
  {
    name: '学术推广活动审批',
    conf: MIN_FORM_CONF,
    fields: [
      rule('input', 'eventName', '活动名称', { required: true, placeholder: '请输入活动名称' }, { titleI18n: { zh: '活动名称', en: 'Event Name', ja: 'イベント名' }, placeholderI18n: { zh: '请输入活动名称', en: 'Enter event name', ja: 'イベント名を入力' } }),
      rule('select', 'eventType', '活动类型', { required: true, options: [{ label: '学术会议', value: '1' }, { label: '科室会', value: '2' }, { label: '手术演示', value: '3' }, { label: '培训会', value: '4' }, { label: '其他', value: '5' }] }, { titleI18n: { zh: '活动类型', en: 'Event Type', ja: 'イベント種別' }, placeholderI18n: { zh: '请选择', en: 'Please select', ja: '選択してください' }, optionsLabelI18n: { '1': { zh: '学术会议', en: 'Academic Conference', ja: '学術会議' }, '2': { zh: '科室会', en: 'Departmental Meeting', ja: '科内会議' }, '3': { zh: '手术演示', en: 'Surgical Demo', ja: '手術デモ' }, '4': { zh: '培训会', en: 'Training Session', ja: '研修会' }, '5': { zh: '其他', en: 'Other', ja: 'その他' } } }),
      rule('date-picker', 'eventDate', '活动日期', { required: true, placeholder: '选择活动日期' }, { titleI18n: { zh: '活动日期', en: 'Event Date', ja: '開催日' }, placeholderI18n: { zh: '选择活动日期', en: 'Select event date', ja: '開催日を選択' } }),
      rule('input', 'venue', '活动地点', { required: true, placeholder: '请输入活动地点' }, { titleI18n: { zh: '活动地点', en: 'Venue', ja: '会場' }, placeholderI18n: { zh: '请输入活动地点', en: 'Enter venue', ja: '会場を入力' } }),
      rule('input-number', 'expectedAttendees', '预计参会人数', { placeholder: '请输入预计人数' }, { titleI18n: { zh: '预计参会人数', en: 'Est. Attendees', ja: '予想参加人数' }, placeholderI18n: { zh: '请输入预计人数', en: 'Enter estimated attendees', ja: '予想人数を入力' } }),
      rule('input-number', 'budget', '预算金额(元)', { required: true, placeholder: '请输入预算金额' }, { titleI18n: { zh: '预算金额(元)', en: 'Budget (CNY)', ja: '予算額（元）' }, placeholderI18n: { zh: '请输入预算金额', en: 'Enter budget amount', ja: '予算額を入力' } }),
      rule('input', 'description', '活动说明', { type: 'textarea', placeholder: '请输入活动说明' }, { titleI18n: { zh: '活动说明', en: 'Description', ja: '活動説明' }, placeholderI18n: { zh: '请输入活动说明', en: 'Enter description', ja: '説明を入力' } }),
      rule('input', 'remark', '备注', { placeholder: '选填' }, { titleI18n: { zh: '备注', en: 'Remark', ja: '備考' }, placeholderI18n: { zh: '选填', en: 'Optional', ja: '任意' } })
    ],
    status: COMMON_STATUS_ENABLE,
    remark: 'CRM-学术推广活动'
  },
  // ===== 5: 样机借用审批 =====
  {
    name: '样机借用审批',
    conf: MIN_FORM_CONF,
    fields: [
      rule('input', 'productName', '样机名称', { required: true, placeholder: '请输入样机名称' }, { titleI18n: { zh: '样机名称', en: 'Demo Unit', ja: 'デモ機名' }, placeholderI18n: { zh: '请输入样机名称', en: 'Enter demo unit name', ja: 'デモ機名を入力' } }),
      rule('input', 'serialNo', '样机序列号', { required: true, placeholder: '请输入序列号' }, { titleI18n: { zh: '样机序列号', en: 'Serial No.', ja: 'シリアル番号' }, placeholderI18n: { zh: '请输入序列号', en: 'Enter serial number', ja: 'シリアル番号を入力' } }),
      rule('input', 'borrowerName', '借用人/客户', { required: true, placeholder: '请输入借用人或客户名' }, { titleI18n: { zh: '借用人/客户', en: 'Borrower / Customer', ja: '借用者/顧客' }, placeholderI18n: { zh: '请输入借用人或客户名', en: 'Enter borrower or customer', ja: '借用者/顧客名を入力' } }),
      rule('input', 'hospitalName', '使用医院', { placeholder: '请输入使用医院' }, { titleI18n: { zh: '使用医院', en: 'Hospital', ja: '使用病院' }, placeholderI18n: { zh: '请输入使用医院', en: 'Enter hospital name', ja: '病院名を入力' } }),
      rule('date-picker', 'borrowDate', '借出日期', { required: true, placeholder: '选择借出日期' }, { titleI18n: { zh: '借出日期', en: 'Borrow Date', ja: '貸出日' }, placeholderI18n: { zh: '选择借出日期', en: 'Select borrow date', ja: '貸出日を選択' } }),
      rule('date-picker', 'expectedReturnDate', '预计归还日期', { required: true, placeholder: '选择预计归还日期' }, { titleI18n: { zh: '预计归还日期', en: 'Expected Return', ja: '返却予定日' }, placeholderI18n: { zh: '选择预计归还日期', en: 'Select expected return date', ja: '返却予定日を選択' } }),
      rule('input', 'purpose', '借用目的', { required: true, type: 'textarea', placeholder: '请输入借用目的' }, { titleI18n: { zh: '借用目的', en: 'Purpose', ja: '借用目的' }, placeholderI18n: { zh: '请输入借用目的', en: 'Enter purpose', ja: '目的を入力' } }),
      rule('input', 'remark', '备注', { placeholder: '选填' }, { titleI18n: { zh: '备注', en: 'Remark', ja: '備考' }, placeholderI18n: { zh: '选填', en: 'Optional', ja: '任意' } })
    ],
    status: COMMON_STATUS_ENABLE,
    remark: 'CRM-样机借用'
  },
  // ===== 6: 提成发放审批 =====
  {
    name: '提成发放审批',
    conf: MIN_FORM_CONF,
    fields: [
      rule('input', 'employeeName', '销售人员', { required: true, placeholder: '请输入销售人员姓名' }, { titleI18n: { zh: '销售人员', en: 'Salesperson', ja: '営業担当' }, placeholderI18n: { zh: '请输入销售人员姓名', en: 'Enter salesperson name', ja: '営業担当を入力' } }),
      rule('input', 'periodValue', '提成周期', { required: true, placeholder: '如：2026-Q1 或 2026-04' }, { titleI18n: { zh: '提成周期', en: 'Commission Period', ja: 'コミッション期間' }, placeholderI18n: { zh: '如：2026-Q1', en: 'e.g. 2026-Q1', ja: '例：2026-Q1' } }),
      rule('input-number', 'salesAmount', '销售额(元)', { required: true, placeholder: '请输入销售额' }, { titleI18n: { zh: '销售额(元)', en: 'Sales Amount (CNY)', ja: '売上高（元）' }, placeholderI18n: { zh: '请输入销售额', en: 'Enter sales amount', ja: '売上高を入力' } }),
      rule('input-number', 'commissionRate', '提成比例(%)', { placeholder: '请输入提成比例' }, { titleI18n: { zh: '提成比例(%)', en: 'Commission Rate (%)', ja: 'コミッション率(%)' }, placeholderI18n: { zh: '请输入提成比例', en: 'Enter commission rate', ja: 'コミッション率を入力' } }),
      rule('input-number', 'commissionAmount', '提成金额(元)', { required: true, placeholder: '请输入提成金额' }, { titleI18n: { zh: '提成金额(元)', en: 'Commission Amount (CNY)', ja: 'コミッション額（元）' }, placeholderI18n: { zh: '请输入提成金额', en: 'Enter commission amount', ja: 'コミッション額を入力' } }),
      rule('input', 'remark', '备注', { placeholder: '选填' }, { titleI18n: { zh: '备注', en: 'Remark', ja: '備考' }, placeholderI18n: { zh: '选填', en: 'Optional', ja: '任意' } })
    ],
    status: COMMON_STATUS_ENABLE,
    remark: 'CRM-提成发放'
  },
  // ===== 7: 经销商返利审批 =====
  {
    name: '经销商返利审批',
    conf: MIN_FORM_CONF,
    fields: [
      rule('input', 'dealerName', '经销商名称', { required: true, placeholder: '请输入经销商名称' }, { titleI18n: { zh: '经销商名称', en: 'Dealer Name', ja: '代理店名' }, placeholderI18n: { zh: '请输入经销商名称', en: 'Enter dealer name', ja: '代理店名を入力' } }),
      rule('input', 'periodValue', '返利周期', { required: true, placeholder: '如：2026-Q1' }, { titleI18n: { zh: '返利周期', en: 'Rebate Period', ja: 'リベート期間' }, placeholderI18n: { zh: '如：2026-Q1', en: 'e.g. 2026-Q1', ja: '例：2026-Q1' } }),
      rule('input-number', 'purchaseAmount', '采购总额(元)', { required: true, placeholder: '请输入采购总额' }, { titleI18n: { zh: '采购总额(元)', en: 'Purchase Amount (CNY)', ja: '仕入総額（元）' }, placeholderI18n: { zh: '请输入采购总额', en: 'Enter purchase amount', ja: '仕入額を入力' } }),
      rule('input-number', 'rebateRate', '返利比例(%)', { placeholder: '请输入返利比例' }, { titleI18n: { zh: '返利比例(%)', en: 'Rebate Rate (%)', ja: 'リベート率(%)' }, placeholderI18n: { zh: '请输入返利比例', en: 'Enter rebate rate', ja: 'リベート率を入力' } }),
      rule('input-number', 'rebateAmount', '返利金额(元)', { required: true, placeholder: '请输入返利金额' }, { titleI18n: { zh: '返利金额(元)', en: 'Rebate Amount (CNY)', ja: 'リベート額（元）' }, placeholderI18n: { zh: '请输入返利金额', en: 'Enter rebate amount', ja: 'リベート額を入力' } }),
      rule('select', 'paymentMethod', '兑付方式', { required: true, options: [{ label: '货款抵扣', value: '1' }, { label: '银行转账', value: '2' }, { label: '赠品折让', value: '3' }] }, { titleI18n: { zh: '兑付方式', en: 'Payment Method', ja: '兌付方式' }, placeholderI18n: { zh: '请选择', en: 'Please select', ja: '選択してください' }, optionsLabelI18n: { '1': { zh: '货款抵扣', en: 'Payment Offset', ja: '代金相殺' }, '2': { zh: '银行转账', en: 'Bank Transfer', ja: '銀行振込' }, '3': { zh: '赠品折让', en: 'Gift Allowance', ja: '景品値引' } } }),
      rule('input', 'remark', '备注', { placeholder: '选填' }, { titleI18n: { zh: '备注', en: 'Remark', ja: '備考' }, placeholderI18n: { zh: '选填', en: 'Optional', ja: '任意' } })
    ],
    status: COMMON_STATUS_ENABLE,
    remark: 'CRM-经销商返利'
  },
  // ===== 8: 经销商准入审批 =====
  {
    name: '经销商准入审批',
    conf: MIN_FORM_CONF,
    fields: [
      rule('input', 'dealerName', '经销商名称', { required: true, placeholder: '请输入经销商名称' }, { titleI18n: { zh: '经销商名称', en: 'Dealer Name', ja: '代理店名' }, placeholderI18n: { zh: '请输入经销商名称', en: 'Enter dealer name', ja: '代理店名を入力' } }),
      rule('input', 'contactPerson', '联系人', { required: true, placeholder: '请输入联系人' }, { titleI18n: { zh: '联系人', en: 'Contact Person', ja: '担当者' }, placeholderI18n: { zh: '请输入联系人', en: 'Enter contact person', ja: '担当者を入力' } }),
      rule('input', 'contactPhone', '联系电话', { required: true, placeholder: '请输入联系电话' }, { titleI18n: { zh: '联系电话', en: 'Phone', ja: '電話番号' }, placeholderI18n: { zh: '请输入联系电话', en: 'Enter phone number', ja: '電話番号を入力' } }),
      rule('input', 'businessLicense', '营业执照号', { required: true, placeholder: '请输入统一社会信用代码' }, { titleI18n: { zh: '营业执照号', en: 'Business License', ja: '営業許可番号' }, placeholderI18n: { zh: '请输入统一社会信用代码', en: 'Enter business license number', ja: '営業許可番号を入力' } }),
      rule('input', 'qualifications', '经营资质', { required: true, type: 'textarea', placeholder: '如：医疗器械经营许可证号' }, { titleI18n: { zh: '经营资质', en: 'Qualifications', ja: '経営資格' }, placeholderI18n: { zh: '如：医疗器械经营许可证号', en: 'e.g. Medical device license no.', ja: '例：医療機器販売許可証番号' } }),
      rule('input', 'coverageArea', '覆盖区域', { placeholder: '请输入覆盖区域' }, { titleI18n: { zh: '覆盖区域', en: 'Coverage Area', ja: '担当エリア' }, placeholderI18n: { zh: '请输入覆盖区域', en: 'Enter coverage area', ja: '担当エリアを入力' } }),
      rule('input', 'remark', '备注', { placeholder: '选填' }, { titleI18n: { zh: '备注', en: 'Remark', ja: '備考' }, placeholderI18n: { zh: '选填', en: 'Optional', ja: '任意' } })
    ],
    status: COMMON_STATUS_ENABLE,
    remark: 'CRM-经销商准入'
  }
]

export const CRM_COMPLIANCE_MODELS = [
  { key: 'crm_adverse_event', name: '不良事件处理', formIndex: 0, nameI18n: '{"zh":"不良事件处理","en":"Adverse Event","ja":"有害事象"}', descriptionI18n: '{"zh":"CRM合规-不良事件处理审批","en":"CRM - Adverse Event","ja":"CRM合規-有害事象審批"}' },
  { key: 'crm_dealer_filing', name: '项目报备审批', formIndex: 1, nameI18n: '{"zh":"项目报备审批","en":"Project Filing","ja":"プロジェクト届出"}', descriptionI18n: '{"zh":"CRM合规-项目报备审批","en":"CRM - Project Filing","ja":"CRM合規-プロジェクト届出"}' },
  { key: 'crm_product_recall', name: '产品召回审批', formIndex: 2, nameI18n: '{"zh":"产品召回审批","en":"Product Recall","ja":"製品リコール"}', descriptionI18n: '{"zh":"CRM合规-产品召回审批","en":"CRM - Product Recall","ja":"CRM合規-製品リコール"}' },
  { key: 'crm_quality_complaint', name: '质量投诉处理', formIndex: 3, nameI18n: '{"zh":"质量投诉处理","en":"Quality Complaint","ja":"品質苦情"}', descriptionI18n: '{"zh":"CRM合规-质量投诉处理","en":"CRM - Quality Complaint","ja":"CRM合規-品質苦情"}' },
  { key: 'crm_academic_event', name: '学术推广活动', formIndex: 4, nameI18n: '{"zh":"学术推广活动","en":"Academic Event","ja":"学術イベント"}', descriptionI18n: '{"zh":"CRM-学术推广活动审批","en":"CRM - Academic Event","ja":"CRM-学術イベント審批"}' },
  { key: 'crm_demo_borrow', name: '样机借用审批', formIndex: 5, nameI18n: '{"zh":"样机借用审批","en":"Demo Unit Borrow","ja":"デモ機借用"}', descriptionI18n: '{"zh":"CRM-样机借用审批","en":"CRM - Demo Unit Borrow","ja":"CRM-デモ機借用審批"}' },
  { key: 'crm_commission_payout', name: '提成发放审批', formIndex: 6, nameI18n: '{"zh":"提成发放审批","en":"Commission Payout","ja":"コミッション支給"}', descriptionI18n: '{"zh":"CRM-提成发放审批","en":"CRM - Commission Payout","ja":"CRM-コミッション支給"}' },
  { key: 'crm_dealer_rebate', name: '经销商返利审批', formIndex: 7, nameI18n: '{"zh":"经销商返利审批","en":"Dealer Rebate","ja":"代理店リベート"}', descriptionI18n: '{"zh":"CRM-经销商返利审批","en":"CRM - Dealer Rebate","ja":"CRM-代理店リベート"}' },
  { key: 'crm_dealer_admission', name: '经销商准入审批', formIndex: 8, nameI18n: '{"zh":"经销商准入审批","en":"Dealer Admission","ja":"代理店審査"}', descriptionI18n: '{"zh":"CRM-经销商准入审批","en":"CRM - Dealer Admission","ja":"CRM-代理店審査"}' }
]

const CANDIDATE_STRATEGY_START_USER_MULTI_LEVEL_DEPT_LEADER = 38
const DEPT_LEADER_LEVEL = 5
const CRM_COMPLIANCE_TASK_LISTENER_BEAN = 'bpmCrmComplianceApprovalTaskListener'

export function getMinimalBpmnXml(processKey: string, processName: string, formId: number): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL" xmlns:bpmndi="http://www.omg.org/spec/BPMN/20100524/DI" xmlns:dc="http://www.omg.org/spec/DD/20100524/DC" xmlns:di="http://www.omg.org/spec/DD/20100524/DI" xmlns:flowable="http://flowable.org/bpmn" id="Definitions_1" targetNamespace="http://flowable.org/bpmn">
  <bpmn:process id="${processKey}" name="${processName}" isExecutable="true">
    <bpmn:startEvent id="StartEvent_1" name="开始"/>
    <bpmn:userTask id="UserTask_1" name="审批" flowable:formKey="${formId}" flowable:candidateStrategy="${CANDIDATE_STRATEGY_START_USER_MULTI_LEVEL_DEPT_LEADER}" flowable:candidateParam="${DEPT_LEADER_LEVEL}">
      <bpmn:extensionElements>
        <flowable:CandidateStrategy>${CANDIDATE_STRATEGY_START_USER_MULTI_LEVEL_DEPT_LEADER}</flowable:CandidateStrategy>
        <flowable:CandidateParam>${DEPT_LEADER_LEVEL}</flowable:CandidateParam>
        <flowable:taskListener event="complete" delegateExpression="\${${CRM_COMPLIANCE_TASK_LISTENER_BEAN}}" id="crmComplianceWriteBackListener"/>
      </bpmn:extensionElements>
    </bpmn:userTask>
    <bpmn:endEvent id="EndEvent_1" name="结束"/>
    <bpmn:sequenceFlow id="Flow_1" sourceRef="StartEvent_1" targetRef="UserTask_1"/>
    <bpmn:sequenceFlow id="Flow_2" sourceRef="UserTask_1" targetRef="EndEvent_1"/>
  </bpmn:process>
  <bpmndi:BPMNDiagram id="BPMNDiagram_1">
    <bpmndi:BPMNPlane id="BPMNPlane_1" bpmnElement="${processKey}">
      <bpmndi:BPMNShape id="BPMNShape_StartEvent_1" bpmnElement="StartEvent_1"><dc:Bounds x="100" y="82" width="36" height="36"/></bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="BPMNShape_UserTask_1" bpmnElement="UserTask_1"><dc:Bounds x="200" y="100" width="100" height="80"/></bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="BPMNShape_EndEvent_1" bpmnElement="EndEvent_1"><dc:Bounds x="400" y="82" width="36" height="36"/></bpmndi:BPMNShape>
      <bpmndi:BPMNEdge id="BPMNEdge_Flow_1" bpmnElement="Flow_1"><di:waypoint x="136" y="100"/><di:waypoint x="200" y="140"/></bpmndi:BPMNEdge>
      <bpmndi:BPMNEdge id="BPMNEdge_Flow_2" bpmnElement="Flow_2"><di:waypoint x="300" y="140"/><di:waypoint x="418" y="100"/></bpmndi:BPMNEdge>
    </bpmndi:BPMNPlane>
  </bpmndi:BPMNDiagram>
</bpmn:definitions>`
}
