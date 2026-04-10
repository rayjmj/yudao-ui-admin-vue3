/**
 * OA行政审批流程种子数据（流程分类、流程表单、流程模型）
 * 供「初始化OA行政流程」页面调用 API 创建
 * 包含：费用报销、付款申请、用印申请（流程 key 与后端 /bpm/oa/expense-reimbursement 等一致）
 */
import type { FormVO } from '@/api/bpm/form'

const COMMON_STATUS_ENABLE = 0

// 流程分类：OA行政（含多语言，便于 App 等按 lang 展示）
export const OA_ADMIN_CATEGORY = {
  name: 'OA行政审批',
  nameI18n: '{"zh":"OA行政审批","en":"OA Administration","ja":"OA行政審批"}',
  code: 'oa_admin',
  status: COMMON_STATUS_ENABLE,
  sort: 20
}

const MIN_FORM_CONF = JSON.stringify({
  form: { labelWidth: '120px', size: 'default' },
  submitBtn: false,
  resetBtn: false
})

/** 单条规则的多语言（可选），用于初始化后 App 等按 lang 展示 */
export type RuleI18n = {
  titleI18n?: { zh: string; en: string; ja: string }
  placeholderI18n?: { zh: string; en: string; ja: string }
  /** 按 option.value 对应 label 多语言 */
  optionsLabelI18n?: Record<string, { zh: string; en: string; ja: string }>
}

function rule(
  type: string,
  field: string,
  title: string,
  opts: { required?: boolean; placeholder?: string; type?: string; options?: { label: string; value: string }[] } = {},
  i18n?: RuleI18n
) {
  const r: Record<string, unknown> = {
    type: type.startsWith('el-') ? type : `el-${type}`,
    field,
    title,
    value: opts.type === 'textarea' ? '' : (opts.options?.[0]?.value ?? ''),
    props: { placeholder: opts.placeholder ?? `请输入${title}` }
  }
  if (i18n?.titleI18n) r.titleI18n = i18n.titleI18n
  if (i18n?.placeholderI18n && r.props) (r.props as Record<string, unknown>).placeholderI18n = i18n.placeholderI18n
  if (opts.required) {
    r.validate = [{ required: true, message: `请填写${title}` }]
  }
  if (opts.type === 'textarea') {
    (r.props as Record<string, string>).type = 'textarea'
  }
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

// OA行政流程的表单定义（含多语言便于 App 按 lang 展示）
export const OA_ADMIN_FORMS: Omit<FormVO, 'id' | 'createTime'>[] = [
  {
    name: '费用报销',
    conf: MIN_FORM_CONF,
    fields: [
      rule('select', 'expenseType', '费用类型', {
        required: true,
        options: [
          { label: '差旅', value: '1' },
          { label: '招待', value: '2' },
          { label: '办公', value: '3' },
          { label: '其他', value: '4' }
        ]
      }, {
        titleI18n: { zh: '费用类型', en: 'Expense Type', ja: '経費種別' },
        placeholderI18n: { zh: '请选择', en: 'Please select', ja: '選択してください' },
        optionsLabelI18n: {
          '1': { zh: '差旅', en: 'Travel', ja: '出張' },
          '2': { zh: '招待', en: 'Entertainment', ja: '接待' },
          '3': { zh: '办公', en: 'Office', ja: '事務' },
          '4': { zh: '其他', en: 'Other', ja: 'その他' }
        }
      }),
      rule('input-number', 'amount', '报销金额(元)', { required: true, placeholder: '请输入报销金额' }, { titleI18n: { zh: '报销金额(元)', en: 'Amount (CNY)', ja: '精算金額（元）' }, placeholderI18n: { zh: '请输入报销金额', en: 'Enter amount', ja: '金額を入力' } }),
      rule('date-picker', 'expenseDate', '费用发生日期', { required: true, placeholder: '选择费用发生日期' }, { titleI18n: { zh: '费用发生日期', en: 'Expense Date', ja: '発生日' }, placeholderI18n: { zh: '选择费用发生日期', en: 'Select date', ja: '日付を選択' } }),
      rule('input', 'description', '费用说明', { required: true, type: 'textarea', placeholder: '请输入费用说明' }, { titleI18n: { zh: '费用说明', en: 'Description', ja: '内容' }, placeholderI18n: { zh: '请输入费用说明', en: 'Enter description', ja: '内容を入力' } }),
      rule('input', 'remark', '备注', { placeholder: '选填' }, { titleI18n: { zh: '备注', en: 'Remark', ja: '備考' }, placeholderI18n: { zh: '选填', en: 'Optional', ja: '任意' } })
    ],
    status: COMMON_STATUS_ENABLE,
    remark: 'OA行政-费用报销'
  },
  {
    name: '付款申请',
    conf: MIN_FORM_CONF,
    fields: [
      rule('select', 'paymentType', '付款类型', {
        required: true,
        options: [
          { label: '货款', value: '1' },
          { label: '费用', value: '2' },
          { label: '工程款', value: '3' },
          { label: '其他', value: '4' }
        ]
      }, {
        titleI18n: { zh: '付款类型', en: 'Payment Type', ja: '支払種別' },
        placeholderI18n: { zh: '请选择', en: 'Please select', ja: '選択してください' },
        optionsLabelI18n: {
          '1': { zh: '货款', en: 'Goods Payment', ja: '商品代金' },
          '2': { zh: '费用', en: 'Expense', ja: '費用' },
          '3': { zh: '工程款', en: 'Project Payment', ja: '工事代金' },
          '4': { zh: '其他', en: 'Other', ja: 'その他' }
        }
      }),
      rule('input', 'payeeName', '收款方名称', { required: true, placeholder: '请输入收款方名称' }, { titleI18n: { zh: '收款方名称', en: 'Payee Name', ja: '受取人名' }, placeholderI18n: { zh: '请输入收款方名称', en: 'Enter payee name', ja: '受取人名を入力' } }),
      rule('input', 'payeeBank', '收款银行', { placeholder: '请输入收款银行' }, { titleI18n: { zh: '收款银行', en: 'Payee Bank', ja: '受取銀行' }, placeholderI18n: { zh: '请输入收款银行', en: 'Enter bank name', ja: '銀行名を入力' } }),
      rule('input', 'payeeAccount', '收款账号', { placeholder: '请输入收款账号' }, { titleI18n: { zh: '收款账号', en: 'Payee Account', ja: '口座番号' }, placeholderI18n: { zh: '请输入收款账号', en: 'Enter account number', ja: '口座番号を入力' } }),
      rule('input-number', 'amount', '付款金额(元)', { required: true, placeholder: '请输入付款金额' }, { titleI18n: { zh: '付款金额(元)', en: 'Amount (CNY)', ja: '金額（元）' }, placeholderI18n: { zh: '请输入付款金额', en: 'Enter amount', ja: '金額を入力' } }),
      rule('input', 'contractNo', '关联合同号', { placeholder: '请输入关联合同编号' }, { titleI18n: { zh: '关联合同号', en: 'Contract No.', ja: '関連契約番号' }, placeholderI18n: { zh: '请输入关联合同编号', en: 'Enter contract number', ja: '契約番号を入力' } }),
      rule('date-picker', 'expectedDate', '期望付款日期', { placeholder: '选择期望付款日期' }, { titleI18n: { zh: '期望付款日期', en: 'Expected Payment Date', ja: '希望支払日' }, placeholderI18n: { zh: '选择期望付款日期', en: 'Select expected date', ja: '希望日を選択' } }),
      rule('input', 'description', '付款事由', { required: true, type: 'textarea', placeholder: '请输入付款事由' }, { titleI18n: { zh: '付款事由', en: 'Payment Reason', ja: '支払事由' }, placeholderI18n: { zh: '请输入付款事由', en: 'Enter payment reason', ja: '支払事由を入力' } }),
      rule('input', 'remark', '备注', { placeholder: '选填' }, { titleI18n: { zh: '备注', en: 'Remark', ja: '備考' }, placeholderI18n: { zh: '选填', en: 'Optional', ja: '任意' } })
    ],
    status: COMMON_STATUS_ENABLE,
    remark: 'OA行政-付款申请'
  },
  {
    name: '用印申请',
    conf: MIN_FORM_CONF,
    fields: [
      rule('select', 'sealType', '印章类型', {
        required: true,
        options: [
          { label: '公章', value: '1' },
          { label: '合同章', value: '2' },
          { label: '财务章', value: '3' },
          { label: '法人章', value: '4' },
          { label: '其他', value: '5' }
        ]
      }, {
        titleI18n: { zh: '印章类型', en: 'Seal Type', ja: '印鑑種別' },
        placeholderI18n: { zh: '请选择', en: 'Please select', ja: '選択してください' },
        optionsLabelI18n: {
          '1': { zh: '公章', en: 'Official Seal', ja: '社印' },
          '2': { zh: '合同章', en: 'Contract Seal', ja: '契約印' },
          '3': { zh: '财务章', en: 'Financial Seal', ja: '経理印' },
          '4': { zh: '法人章', en: 'Corporate Seal', ja: '代表印' },
          '5': { zh: '其他', en: 'Other', ja: 'その他' }
        }
      }),
      rule('input', 'usePurpose', '用印目的', { required: true, placeholder: '请输入用印目的' }, { titleI18n: { zh: '用印目的', en: 'Purpose', ja: '使用目的' }, placeholderI18n: { zh: '请输入用印目的', en: 'Enter purpose', ja: '目的を入力' } }),
      rule('input', 'documentName', '文件名称', { required: true, placeholder: '请输入需盖章的文件名称' }, { titleI18n: { zh: '文件名称', en: 'Document Name', ja: '文書名' }, placeholderI18n: { zh: '请输入需盖章的文件名称', en: 'Enter document name', ja: '文書名を入力' } }),
      rule('input-number', 'copies', '用印份数', { required: true, placeholder: '请输入份数' }, { titleI18n: { zh: '用印份数', en: 'Copies', ja: '部数' }, placeholderI18n: { zh: '请输入份数', en: 'Enter number of copies', ja: '部数を入力' } }),
      rule('date-picker', 'useTime', '用印时间', { required: true, placeholder: '选择用印时间' }, { titleI18n: { zh: '用印时间', en: 'Usage Date', ja: '使用日' }, placeholderI18n: { zh: '选择用印时间', en: 'Select date', ja: '日付を選択' } }),
      rule('input', 'remark', '备注', { placeholder: '选填' }, { titleI18n: { zh: '备注', en: 'Remark', ja: '備考' }, placeholderI18n: { zh: '选填', en: 'Optional', ja: '任意' } })
    ],
    status: COMMON_STATUS_ENABLE,
    remark: 'OA行政-用印申请'
  }
]

// 流程 key 与表单在 OA_ADMIN_FORMS 中的下标对应（含多语言，便于 App 按 lang 展示）
export const OA_ADMIN_MODELS = [
  { key: 'oa_expense', name: '费用报销', formIndex: 0,
    nameI18n: '{"zh":"费用报销","en":"Expense Reimbursement","ja":"経費精算"}',
    descriptionI18n: '{"zh":"OA行政-费用报销","en":"OA - Expense Reimbursement","ja":"OA行政-経費精算"}' },
  { key: 'oa_payment_request', name: '付款申请', formIndex: 1,
    nameI18n: '{"zh":"付款申请","en":"Payment Request","ja":"支払申請"}',
    descriptionI18n: '{"zh":"OA行政-付款申请","en":"OA - Payment Request","ja":"OA行政-支払申請"}' },
  { key: 'oa_seal', name: '用印申请', formIndex: 2,
    nameI18n: '{"zh":"用印申请","en":"Seal Request","ja":"押印申請"}',
    descriptionI18n: '{"zh":"OA行政-用印申请","en":"OA - Seal Request","ja":"OA行政-押印申請"}' }
]

/** 审批策略：发起人连续多级部门负责人 */
const CANDIDATE_STRATEGY_START_USER_MULTI_LEVEL_DEPT_LEADER = 38
const DEPT_LEADER_LEVEL = 5
const OA_ADMIN_TASK_LISTENER_BEAN = 'bpmOaAdminApprovalTaskListener'

export function getMinimalBpmnXml(processKey: string, processName: string, formId: number): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL" xmlns:bpmndi="http://www.omg.org/spec/BPMN/20100524/DI" xmlns:dc="http://www.omg.org/spec/DD/20100524/DC" xmlns:di="http://www.omg.org/spec/DD/20100524/DI" xmlns:flowable="http://flowable.org/bpmn" id="Definitions_1" targetNamespace="http://flowable.org/bpmn">
  <bpmn:process id="${processKey}" name="${processName}" isExecutable="true">
    <bpmn:startEvent id="StartEvent_1" name="开始"/>
    <bpmn:userTask id="UserTask_1" name="审批" flowable:formKey="${formId}" flowable:candidateStrategy="${CANDIDATE_STRATEGY_START_USER_MULTI_LEVEL_DEPT_LEADER}" flowable:candidateParam="${DEPT_LEADER_LEVEL}">
      <bpmn:extensionElements>
        <flowable:CandidateStrategy>${CANDIDATE_STRATEGY_START_USER_MULTI_LEVEL_DEPT_LEADER}</flowable:CandidateStrategy>
        <flowable:CandidateParam>${DEPT_LEADER_LEVEL}</flowable:CandidateParam>
        <flowable:taskListener event="complete" delegateExpression="\${${OA_ADMIN_TASK_LISTENER_BEAN}}" id="oaAdminWriteBackListener"/>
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
