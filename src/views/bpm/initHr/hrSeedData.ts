/**
 * HR人事审批流程种子数据（流程分类、流程表单、流程模型）
 * 供「初始化HR人事流程」页面调用 API 创建
 * 包含：员工异动、招聘需求、薪酬确认、绩效评分确认、定薪/调薪审批、月度工资发放审批
 */
import type { FormVO } from '@/api/bpm/form'

const COMMON_STATUS_ENABLE = 0

export const HR_CATEGORY = {
  name: 'HR人事审批',
  nameI18n: '{"zh":"HR人事审批","en":"HR Management","ja":"人事審批"}',
  code: 'hr',
  status: COMMON_STATUS_ENABLE,
  sort: 30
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

export const HR_FORMS: Omit<FormVO, 'id' | 'createTime'>[] = [
  // ===== 0: 员工异动申请 =====
  {
    name: '员工异动申请',
    conf: MIN_FORM_CONF,
    fields: [
      rule('select', 'transferType', '异动类型', {
        required: true,
        options: [
          { label: '调岗', value: '1' },
          { label: '调薪', value: '2' },
          { label: '晋升', value: '3' },
          { label: '降级', value: '4' },
          { label: '转正', value: '5' },
          { label: '离职', value: '6' }
        ]
      }, {
        titleI18n: { zh: '异动类型', en: 'Transfer Type', ja: '異動種別' },
        placeholderI18n: { zh: '请选择', en: 'Please select', ja: '選択してください' },
        optionsLabelI18n: {
          '1': { zh: '调岗', en: 'Transfer', ja: '配置転換' },
          '2': { zh: '调薪', en: 'Salary Adjustment', ja: '給与変更' },
          '3': { zh: '晋升', en: 'Promotion', ja: '昇進' },
          '4': { zh: '降级', en: 'Demotion', ja: '降格' },
          '5': { zh: '转正', en: 'Regularization', ja: '正社員登用' },
          '6': { zh: '离职', en: 'Resignation', ja: '退職' }
        }
      }),
      rule('input', 'employeeName', '员工姓名', { required: true, placeholder: '请输入员工姓名' }, { titleI18n: { zh: '员工姓名', en: 'Employee Name', ja: '社員氏名' }, placeholderI18n: { zh: '请输入员工姓名', en: 'Enter employee name', ja: '社員氏名を入力' } }),
      rule('input', 'oldDeptName', '原部门', { placeholder: '请输入原部门' }, { titleI18n: { zh: '原部门', en: 'Current Dept', ja: '現部署' }, placeholderI18n: { zh: '请输入原部门', en: 'Enter current department', ja: '現部署を入力' } }),
      rule('input', 'newDeptName', '新部门', { placeholder: '请输入新部门' }, { titleI18n: { zh: '新部门', en: 'New Dept', ja: '新部署' }, placeholderI18n: { zh: '请输入新部门', en: 'Enter new department', ja: '新部署を入力' } }),
      rule('input', 'oldPostName', '原岗位', { placeholder: '请输入原岗位' }, { titleI18n: { zh: '原岗位', en: 'Current Position', ja: '現職位' }, placeholderI18n: { zh: '请输入原岗位', en: 'Enter current position', ja: '現職位を入力' } }),
      rule('input', 'newPostName', '新岗位', { placeholder: '请输入新岗位' }, { titleI18n: { zh: '新岗位', en: 'New Position', ja: '新職位' }, placeholderI18n: { zh: '请输入新岗位', en: 'Enter new position', ja: '新職位を入力' } }),
      rule('date-picker', 'effectiveDate', '生效日期', { required: true, placeholder: '选择生效日期' }, { titleI18n: { zh: '生效日期', en: 'Effective Date', ja: '発効日' }, placeholderI18n: { zh: '选择生效日期', en: 'Select effective date', ja: '発効日を選択' } }),
      rule('input', 'reason', '异动原因', { required: true, type: 'textarea', placeholder: '请输入异动原因' }, { titleI18n: { zh: '异动原因', en: 'Reason', ja: '異動理由' }, placeholderI18n: { zh: '请输入异动原因', en: 'Enter reason', ja: '理由を入力' } })
    ],
    status: COMMON_STATUS_ENABLE,
    remark: 'HR-员工异动'
  },
  // ===== 1: 招聘需求申请 =====
  {
    name: '招聘需求申请',
    conf: MIN_FORM_CONF,
    fields: [
      rule('input', 'positionName', '招聘岗位', { required: true, placeholder: '请输入招聘岗位名称' }, { titleI18n: { zh: '招聘岗位', en: 'Position', ja: '募集職種' }, placeholderI18n: { zh: '请输入招聘岗位名称', en: 'Enter position name', ja: '職種名を入力' } }),
      rule('input', 'deptName', '需求部门', { required: true, placeholder: '请输入需求部门' }, { titleI18n: { zh: '需求部门', en: 'Department', ja: '部署' }, placeholderI18n: { zh: '请输入需求部门', en: 'Enter department', ja: '部署を入力' } }),
      rule('input-number', 'count', '招聘人数', { required: true, placeholder: '请输入招聘人数' }, { titleI18n: { zh: '招聘人数', en: 'Headcount', ja: '募集人数' }, placeholderI18n: { zh: '请输入招聘人数', en: 'Enter headcount', ja: '人数を入力' } }),
      rule('input', 'requirements', '岗位要求', { required: true, type: 'textarea', placeholder: '请输入岗位要求' }, { titleI18n: { zh: '岗位要求', en: 'Requirements', ja: '要件' }, placeholderI18n: { zh: '请输入岗位要求', en: 'Enter requirements', ja: '要件を入力' } }),
      rule('date-picker', 'deadline', '截止日期', { required: true, placeholder: '选择截止日期' }, { titleI18n: { zh: '截止日期', en: 'Deadline', ja: '締切日' }, placeholderI18n: { zh: '选择截止日期', en: 'Select deadline', ja: '締切日を選択' } }),
      rule('input', 'remark', '备注', { placeholder: '选填' }, { titleI18n: { zh: '备注', en: 'Remark', ja: '備考' }, placeholderI18n: { zh: '选填', en: 'Optional', ja: '任意' } })
    ],
    status: COMMON_STATUS_ENABLE,
    remark: 'HR-招聘需求'
  },
  // ===== 2: 薪酬确认申请 =====
  {
    name: '薪酬确认申请',
    conf: MIN_FORM_CONF,
    fields: [
      rule('input', 'salaryMonth', '薪资月份', { required: true, placeholder: '如：2026-04' }, { titleI18n: { zh: '薪资月份', en: 'Salary Month', ja: '給与月' }, placeholderI18n: { zh: '如：2026-04', en: 'e.g. 2026-04', ja: '例：2026-04' } }),
      rule('input', 'deptName', '部门', { placeholder: '请输入部门' }, { titleI18n: { zh: '部门', en: 'Department', ja: '部署' }, placeholderI18n: { zh: '请输入部门', en: 'Enter department', ja: '部署を入力' } }),
      rule('input-number', 'totalEmployees', '总人数', { required: true, placeholder: '请输入总人数' }, { titleI18n: { zh: '总人数', en: 'Headcount', ja: '総人数' }, placeholderI18n: { zh: '请输入总人数', en: 'Enter headcount', ja: '人数を入力' } }),
      rule('input-number', 'totalGross', '应发总额(元)', { required: true, placeholder: '请输入应发总额' }, { titleI18n: { zh: '应发总额(元)', en: 'Gross Total (CNY)', ja: '総支給額（元）' }, placeholderI18n: { zh: '请输入应发总额', en: 'Enter gross total', ja: '総支給額を入力' } }),
      rule('input-number', 'totalNet', '实发总额(元)', { required: true, placeholder: '请输入实发总额' }, { titleI18n: { zh: '实发总额(元)', en: 'Net Total (CNY)', ja: '手取総額（元）' }, placeholderI18n: { zh: '请输入实发总额', en: 'Enter net total', ja: '手取額を入力' } }),
      rule('input', 'remark', '备注', { placeholder: '选填' }, { titleI18n: { zh: '备注', en: 'Remark', ja: '備考' }, placeholderI18n: { zh: '选填', en: 'Optional', ja: '任意' } })
    ],
    status: COMMON_STATUS_ENABLE,
    remark: 'HR-薪酬确认'
  },
  // ===== 3: 绩效评分确认 =====
  {
    name: '绩效评分确认',
    conf: MIN_FORM_CONF,
    fields: [
      rule('input', 'employeeName', '被考核人', { required: true, placeholder: '请输入被考核人姓名' }, { titleI18n: { zh: '被考核人', en: 'Employee', ja: '被評価者' }, placeholderI18n: { zh: '请输入被考核人姓名', en: 'Enter employee name', ja: '被評価者を入力' } }),
      rule('input', 'deptName', '所在部门', { required: true, placeholder: '请输入部门' }, { titleI18n: { zh: '所在部门', en: 'Department', ja: '所属部署' }, placeholderI18n: { zh: '请输入部门', en: 'Enter department', ja: '部署を入力' } }),
      rule('input', 'periodValue', '考核周期', { required: true, placeholder: '如：2026-Q1 或 2026-04' }, { titleI18n: { zh: '考核周期', en: 'Period', ja: '評価期間' }, placeholderI18n: { zh: '如：2026-Q1', en: 'e.g. 2026-Q1', ja: '例：2026-Q1' } }),
      rule('input-number', 'selfScore', '自评得分', { required: true, placeholder: '请输入自评分(0-100)' }, { titleI18n: { zh: '自评得分', en: 'Self Score', ja: '自己評価' }, placeholderI18n: { zh: '请输入自评分(0-100)', en: 'Enter self score (0-100)', ja: '自己評価を入力(0-100)' } }),
      rule('input-number', 'supervisorScore', '上级评分', { placeholder: '请输入上级评分(0-100)' }, { titleI18n: { zh: '上级评分', en: 'Supervisor Score', ja: '上司評価' }, placeholderI18n: { zh: '请输入上级评分(0-100)', en: 'Enter supervisor score', ja: '上司評価を入力' } }),
      rule('select', 'performanceGrade', '绩效等级', {
        required: true,
        options: [
          { label: 'S(卓越)', value: 'S' },
          { label: 'A(优秀)', value: 'A' },
          { label: 'B(良好)', value: 'B' },
          { label: 'C(合格)', value: 'C' },
          { label: 'D(不合格)', value: 'D' }
        ]
      }, {
        titleI18n: { zh: '绩效等级', en: 'Performance Grade', ja: '評価ランク' },
        placeholderI18n: { zh: '请选择', en: 'Please select', ja: '選択してください' },
        optionsLabelI18n: {
          S: { zh: 'S(卓越)', en: 'S (Outstanding)', ja: 'S（卓越）' },
          A: { zh: 'A(优秀)', en: 'A (Excellent)', ja: 'A（優秀）' },
          B: { zh: 'B(良好)', en: 'B (Good)', ja: 'B（良好）' },
          C: { zh: 'C(合格)', en: 'C (Satisfactory)', ja: 'C（合格）' },
          D: { zh: 'D(不合格)', en: 'D (Unsatisfactory)', ja: 'D（不合格）' }
        }
      }),
      rule('input', 'remark', '评价说明', { type: 'textarea', placeholder: '请输入综合评价' }, { titleI18n: { zh: '评价说明', en: 'Comments', ja: '評価コメント' }, placeholderI18n: { zh: '请输入综合评价', en: 'Enter comments', ja: 'コメントを入力' } })
    ],
    status: COMMON_STATUS_ENABLE,
    remark: 'HR-绩效评分确认'
  },
  // ===== 4: 定薪/调薪审批 =====
  {
    name: '定薪/调薪审批',
    conf: MIN_FORM_CONF,
    fields: [
      rule('select', 'adjustType', '调整类型', {
        required: true,
        options: [
          { label: '新员工定薪', value: '1' },
          { label: '调薪', value: '2' },
          { label: '转正定薪', value: '3' }
        ]
      }, {
        titleI18n: { zh: '调整类型', en: 'Adjustment Type', ja: '調整種別' },
        placeholderI18n: { zh: '请选择', en: 'Please select', ja: '選択してください' },
        optionsLabelI18n: {
          '1': { zh: '新员工定薪', en: 'New Hire Salary', ja: '新入社員給与' },
          '2': { zh: '调薪', en: 'Salary Adjustment', ja: '給与変更' },
          '3': { zh: '转正定薪', en: 'Regularization Salary', ja: '正社員登用給与' }
        }
      }),
      rule('input', 'employeeName', '员工姓名', { required: true, placeholder: '请输入员工姓名' }, { titleI18n: { zh: '员工姓名', en: 'Employee Name', ja: '社員氏名' }, placeholderI18n: { zh: '请输入员工姓名', en: 'Enter employee name', ja: '社員氏名を入力' } }),
      rule('input', 'deptName', '所在部门', { placeholder: '请输入部门' }, { titleI18n: { zh: '所在部门', en: 'Department', ja: '所属部署' }, placeholderI18n: { zh: '请输入部门', en: 'Enter department', ja: '部署を入力' } }),
      rule('input', 'postName', '岗位', { placeholder: '请输入岗位' }, { titleI18n: { zh: '岗位', en: 'Position', ja: '職位' }, placeholderI18n: { zh: '请输入岗位', en: 'Enter position', ja: '職位を入力' } }),
      rule('input-number', 'currentSalary', '现薪资(元/月)', { placeholder: '新员工可不填' }, { titleI18n: { zh: '现薪资(元/月)', en: 'Current Salary (CNY/month)', ja: '現給与（元/月）' }, placeholderI18n: { zh: '新员工可不填', en: 'Optional for new hire', ja: '新入社員は省略可' } }),
      rule('input-number', 'proposedSalary', '调整后薪资(元/月)', { required: true, placeholder: '请输入调整后薪资' }, { titleI18n: { zh: '调整后薪资(元/月)', en: 'Proposed Salary (CNY/month)', ja: '調整後給与（元/月）' }, placeholderI18n: { zh: '请输入调整后薪资', en: 'Enter proposed salary', ja: '調整後給与を入力' } }),
      rule('date-picker', 'effectiveDate', '生效日期', { required: true, placeholder: '选择生效日期' }, { titleI18n: { zh: '生效日期', en: 'Effective Date', ja: '発効日' }, placeholderI18n: { zh: '选择生效日期', en: 'Select effective date', ja: '発効日を選択' } }),
      rule('input', 'reason', '调整原因', { required: true, type: 'textarea', placeholder: '请输入调整原因' }, { titleI18n: { zh: '调整原因', en: 'Reason', ja: '調整理由' }, placeholderI18n: { zh: '请输入调整原因', en: 'Enter reason', ja: '理由を入力' } })
    ],
    status: COMMON_STATUS_ENABLE,
    remark: 'HR-定薪/调薪'
  },
  // ===== 5: 月度工资发放审批 =====
  {
    name: '月度工资发放审批',
    conf: MIN_FORM_CONF,
    fields: [
      rule('input', 'salaryMonth', '工资月份', { required: true, placeholder: '如：2026-04' }, { titleI18n: { zh: '工资月份', en: 'Payroll Month', ja: '給与月' }, placeholderI18n: { zh: '如：2026-04', en: 'e.g. 2026-04', ja: '例：2026-04' } }),
      rule('input-number', 'totalEmployees', '发放人数', { required: true, placeholder: '请输入发放人数' }, { titleI18n: { zh: '发放人数', en: 'Payout Headcount', ja: '支給人数' }, placeholderI18n: { zh: '请输入发放人数', en: 'Enter headcount', ja: '人数を入力' } }),
      rule('input-number', 'totalGross', '应发总额(元)', { required: true, placeholder: '请输入应发总额' }, { titleI18n: { zh: '应发总额(元)', en: 'Gross Total (CNY)', ja: '総支給額（元）' }, placeholderI18n: { zh: '请输入应发总额', en: 'Enter gross total', ja: '総支給額を入力' } }),
      rule('input-number', 'totalDeduction', '扣除总额(元)', { required: true, placeholder: '含社保/公积金/个税等' }, { titleI18n: { zh: '扣除总额(元)', en: 'Total Deductions (CNY)', ja: '控除合計（元）' }, placeholderI18n: { zh: '含社保/公积金/个税等', en: 'Including insurance, tax, etc.', ja: '社会保険・税金等含む' } }),
      rule('input-number', 'totalNet', '实发总额(元)', { required: true, placeholder: '请输入实发总额' }, { titleI18n: { zh: '实发总额(元)', en: 'Net Total (CNY)', ja: '手取総額（元）' }, placeholderI18n: { zh: '请输入实发总额', en: 'Enter net total', ja: '手取額を入力' } }),
      rule('input', 'paymentBank', '发放银行', { placeholder: '请输入发放银行' }, { titleI18n: { zh: '发放银行', en: 'Payment Bank', ja: '振込銀行' }, placeholderI18n: { zh: '请输入发放银行', en: 'Enter bank name', ja: '銀行名を入力' } }),
      rule('input', 'remark', '备注', { placeholder: '选填' }, { titleI18n: { zh: '备注', en: 'Remark', ja: '備考' }, placeholderI18n: { zh: '选填', en: 'Optional', ja: '任意' } })
    ],
    status: COMMON_STATUS_ENABLE,
    remark: 'HR-月度工资发放'
  }
]

export const HR_MODELS = [
  { key: 'hr_employee_transfer', name: '员工异动', formIndex: 0,
    nameI18n: '{"zh":"员工异动","en":"Employee Transfer","ja":"人事異動"}',
    descriptionI18n: '{"zh":"HR-员工异动审批","en":"HR - Employee Transfer","ja":"人事-異動審批"}' },
  { key: 'hr_recruitment', name: '招聘需求', formIndex: 1,
    nameI18n: '{"zh":"招聘需求","en":"Recruitment","ja":"採用需要"}',
    descriptionI18n: '{"zh":"HR-招聘需求审批","en":"HR - Recruitment","ja":"人事-採用審批"}' },
  { key: 'hr_salary_confirm', name: '薪酬确认', formIndex: 2,
    nameI18n: '{"zh":"薪酬确认","en":"Salary Confirmation","ja":"給与確認"}',
    descriptionI18n: '{"zh":"HR-薪酬确认审批","en":"HR - Salary Confirmation","ja":"人事-給与確認"}' },
  { key: 'hr_performance_confirm', name: '绩效评分确认', formIndex: 3,
    nameI18n: '{"zh":"绩效评分确认","en":"Performance Confirmation","ja":"評価確認"}',
    descriptionI18n: '{"zh":"HR-绩效评分确认审批","en":"HR - Performance Confirmation","ja":"人事-評価確認"}' },
  { key: 'hr_salary_adjust', name: '定薪/调薪审批', formIndex: 4,
    nameI18n: '{"zh":"定薪/调薪审批","en":"Salary Adjustment","ja":"給与調整"}',
    descriptionI18n: '{"zh":"HR-定薪/调薪审批","en":"HR - Salary Adjustment","ja":"人事-給与調整"}' },
  { key: 'hr_salary_payout', name: '月度工资发放', formIndex: 5,
    nameI18n: '{"zh":"月度工资发放","en":"Payroll Payout","ja":"月次給与支給"}',
    descriptionI18n: '{"zh":"HR-月度工资发放审批","en":"HR - Payroll Payout","ja":"人事-月次給与支給"}' }
]

const CANDIDATE_STRATEGY_START_USER_MULTI_LEVEL_DEPT_LEADER = 38
const DEPT_LEADER_LEVEL = 5
const HR_TASK_LISTENER_BEAN = 'bpmHrApprovalTaskListener'

export function getMinimalBpmnXml(processKey: string, processName: string, formId: number): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL" xmlns:bpmndi="http://www.omg.org/spec/BPMN/20100524/DI" xmlns:dc="http://www.omg.org/spec/DD/20100524/DC" xmlns:di="http://www.omg.org/spec/DD/20100524/DI" xmlns:flowable="http://flowable.org/bpmn" id="Definitions_1" targetNamespace="http://flowable.org/bpmn">
  <bpmn:process id="${processKey}" name="${processName}" isExecutable="true">
    <bpmn:startEvent id="StartEvent_1" name="开始"/>
    <bpmn:userTask id="UserTask_1" name="审批" flowable:formKey="${formId}" flowable:candidateStrategy="${CANDIDATE_STRATEGY_START_USER_MULTI_LEVEL_DEPT_LEADER}" flowable:candidateParam="${DEPT_LEADER_LEVEL}">
      <bpmn:extensionElements>
        <flowable:CandidateStrategy>${CANDIDATE_STRATEGY_START_USER_MULTI_LEVEL_DEPT_LEADER}</flowable:CandidateStrategy>
        <flowable:CandidateParam>${DEPT_LEADER_LEVEL}</flowable:CandidateParam>
        <flowable:taskListener event="complete" delegateExpression="\${${HR_TASK_LISTENER_BEAN}}" id="hrWriteBackListener"/>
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
