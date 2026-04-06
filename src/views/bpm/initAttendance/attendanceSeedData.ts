/**
 * 考勤审批流程种子数据（流程分类、流程表单、流程模型）
 * 供「初始化考勤流程」页面调用 API 创建
 */
import type { FormVO } from '@/api/bpm/form'

const COMMON_STATUS_ENABLE = 0

// 流程分类：考勤申请（含多语言，便于 App 等按 lang 展示）
export const ATTENDANCE_CATEGORY = {
  name: '考勤申请',
  nameI18n: '{"zh":"考勤申请","en":"Attendance","ja":"勤怠申請"}',
  code: 'attendance',
  status: COMMON_STATUS_ENABLE,
  sort: 10
}

// 最小表单配置（form-create 的 option）
const MIN_FORM_CONF = JSON.stringify({
  form: { labelWidth: '100px', size: 'default' },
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

// 构建 form-create 单条规则（element-ui），可选多语言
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

// 五个考勤流程的表单定义（name + fields），含多语言便于 App 按 lang 展示
export const ATTENDANCE_FORMS: Omit<FormVO, 'id' | 'createTime'>[] = [
  {
    name: '请假申请',
    conf: MIN_FORM_CONF,
    fields: [
      rule(
        'select',
        'leaveType',
        '请假类型',
        {
          required: true,
          options: [
            { label: '事假', value: '事假' },
            { label: '病假', value: '病假' },
            { label: '年假', value: '年假' },
            { label: '调休', value: '调休' },
            { label: '其他', value: '其他' }
          ]
        },
        {
          titleI18n: { zh: '请假类型', en: 'Leave Type', ja: '休暇タイプ' },
          placeholderI18n: { zh: '请选择', en: 'Please select', ja: '選択してください' },
          optionsLabelI18n: {
            事假: { zh: '事假', en: 'Personal leave', ja: '私用休暇' },
            病假: { zh: '病假', en: 'Sick leave', ja: '病休' },
            年假: { zh: '年假', en: 'Annual leave', ja: '年休' },
            调休: { zh: '调休', en: 'Time off in lieu', ja: '振替休暇' },
            其他: { zh: '其他', en: 'Other', ja: 'その他' }
          }
        }
      ),
      rule('date-picker', 'startTime', '开始时间', { required: true, placeholder: '选择开始时间' }, { titleI18n: { zh: '开始时间', en: 'Start Time', ja: '開始時間' }, placeholderI18n: { zh: '选择开始时间', en: 'Select start time', ja: '開始時間を選択' } }),
      rule('date-picker', 'endTime', '结束时间', { required: true, placeholder: '选择结束时间' }, { titleI18n: { zh: '结束时间', en: 'End Time', ja: '終了時間' }, placeholderI18n: { zh: '选择结束时间', en: 'Select end time', ja: '終了時間を選択' } }),
      rule('input', 'reason', '请假事由', { required: true, type: 'textarea', placeholder: '请输入请假事由' }, { titleI18n: { zh: '请假事由', en: 'Reason', ja: '事由' }, placeholderI18n: { zh: '请输入请假事由', en: 'Enter reason', ja: '事由を入力' } }),
      rule('input', 'remark', '备注', { placeholder: '选填' }, { titleI18n: { zh: '备注', en: 'Remark', ja: '備考' }, placeholderI18n: { zh: '选填', en: 'Optional', ja: '任意' } })
    ],
    status: COMMON_STATUS_ENABLE,
    remark: '考勤-请假'
  },
  {
    name: '出差申请',
    conf: MIN_FORM_CONF,
    fields: [
      rule('input', 'destination', '出差目的地', { required: true, placeholder: '请输入目的地' }, { titleI18n: { zh: '出差目的地', en: 'Destination', ja: '出張先' }, placeholderI18n: { zh: '请输入目的地', en: 'Enter destination', ja: '出張先を入力' } }),
      rule('date-picker', 'startTime', '开始时间', { required: true, placeholder: '选择开始时间' }, { titleI18n: { zh: '开始时间', en: 'Start Time', ja: '開始時間' }, placeholderI18n: { zh: '选择开始时间', en: 'Select start time', ja: '開始時間を選択' } }),
      rule('date-picker', 'endTime', '结束时间', { required: true, placeholder: '选择结束时间' }, { titleI18n: { zh: '结束时间', en: 'End Time', ja: '終了時間' }, placeholderI18n: { zh: '选择结束时间', en: 'Select end time', ja: '終了時間を選択' } }),
      rule('input', 'reason', '出差事由', { required: true, type: 'textarea', placeholder: '请输入出差事由' }, { titleI18n: { zh: '出差事由', en: 'Reason', ja: '出張事由' }, placeholderI18n: { zh: '请输入出差事由', en: 'Enter reason', ja: '事由を入力' } }),
      rule('input', 'remark', '备注', { placeholder: '选填' }, { titleI18n: { zh: '备注', en: 'Remark', ja: '備考' }, placeholderI18n: { zh: '选填', en: 'Optional', ja: '任意' } })
    ],
    status: COMMON_STATUS_ENABLE,
    remark: '考勤-出差'
  },
  {
    name: '加班申请',
    conf: MIN_FORM_CONF,
    fields: [
      rule('date-picker', 'workDate', '加班日期', { required: true, placeholder: '选择日期' }, { titleI18n: { zh: '加班日期', en: 'Overtime Date', ja: '残業日' }, placeholderI18n: { zh: '选择日期', en: 'Select date', ja: '日付を選択' } }),
      rule('time-picker', 'startTime', '开始时间', { required: true, placeholder: '选择开始时间' }, { titleI18n: { zh: '开始时间', en: 'Start Time', ja: '開始時間' }, placeholderI18n: { zh: '选择开始时间', en: 'Select start time', ja: '開始時間を選択' } }),
      rule('time-picker', 'endTime', '结束时间', { required: true, placeholder: '选择结束时间' }, { titleI18n: { zh: '结束时间', en: 'End Time', ja: '終了時間' }, placeholderI18n: { zh: '选择结束时间', en: 'Select end time', ja: '終了時間を選択' } }),
      rule('input', 'reason', '加班事由', { required: true, type: 'textarea', placeholder: '请输入加班事由' }, { titleI18n: { zh: '加班事由', en: 'Reason', ja: '残業事由' }, placeholderI18n: { zh: '请输入加班事由', en: 'Enter reason', ja: '事由を入力' } }),
      rule('input', 'remark', '备注', { placeholder: '选填' }, { titleI18n: { zh: '备注', en: 'Remark', ja: '備考' }, placeholderI18n: { zh: '选填', en: 'Optional', ja: '任意' } })
    ],
    status: COMMON_STATUS_ENABLE,
    remark: '考勤-加班'
  },
  {
    name: '补卡申请',
    conf: MIN_FORM_CONF,
    fields: [
      rule(
        'select',
        'correctionType',
        '补卡类型',
        {
          required: true,
          options: [
            { label: '上班补卡', value: '1' },
            { label: '下班补卡', value: '2' }
          ]
        },
        {
          titleI18n: { zh: '补卡类型', en: 'Punch Type', ja: '打刻種別' },
          placeholderI18n: { zh: '请选择', en: 'Please select', ja: '選択してください' },
          optionsLabelI18n: {
            '1': { zh: '上班补卡', en: 'Clock-in', ja: '出勤打刻' },
            '2': { zh: '下班补卡', en: 'Clock-out', ja: '退勤打刻' }
          }
        }
      ),
      rule('date-picker', 'attendanceDate', '补卡日期', { required: true, placeholder: '选择补卡日期' }, { titleI18n: { zh: '补卡日期', en: 'Punch Date', ja: '打刻日' }, placeholderI18n: { zh: '选择补卡日期', en: 'Select date', ja: '日付を選択' } }),
      rule('time-picker', 'correctionTime', '补卡时间', { required: true, placeholder: '选择时间' }, { titleI18n: { zh: '补卡时间', en: 'Punch Time', ja: '打刻時刻' }, placeholderI18n: { zh: '选择时间', en: 'Select time', ja: '時刻を選択' } }),
      rule('input', 'reason', '补卡原因', { required: true, type: 'textarea', placeholder: '如：忘记打卡、手机故障等' }, { titleI18n: { zh: '事由', en: 'Reason', ja: '事由' }, placeholderI18n: { zh: '如：忘记打卡、手机故障等', en: 'e.g. Forgot to punch, device issue', ja: '例：打刻忘れ、端末不調' } })
    ],
    status: COMMON_STATUS_ENABLE,
    remark: '考勤-补卡'
  },
  {
    name: '外出申请',
    conf: MIN_FORM_CONF,
    fields: [
      rule('input', 'place', '外出地点', { required: true, placeholder: '请输入外出地点' }, { titleI18n: { zh: '外出地点', en: 'Destination', ja: '外出先' }, placeholderI18n: { zh: '请输入外出地点', en: 'Enter destination', ja: '外出先を入力' } }),
      rule('date-picker', 'startTime', '开始时间', { required: true, placeholder: '选择开始时间' }, { titleI18n: { zh: '开始时间', en: 'Start Time', ja: '開始時間' }, placeholderI18n: { zh: '选择开始时间', en: 'Select start time', ja: '開始時間を選択' } }),
      rule('date-picker', 'endTime', '结束时间', { required: true, placeholder: '选择结束时间' }, { titleI18n: { zh: '结束时间', en: 'End Time', ja: '終了時間' }, placeholderI18n: { zh: '选择结束时间', en: 'Select end time', ja: '終了時間を選択' } }),
      rule('input', 'reason', '外出事由', { required: true, type: 'textarea', placeholder: '请输入外出事由' }, { titleI18n: { zh: '外出事由', en: 'Reason', ja: '外出事由' }, placeholderI18n: { zh: '请输入外出事由', en: 'Enter reason', ja: '事由を入力' } }),
      rule('input', 'remark', '备注', { placeholder: '选填' }, { titleI18n: { zh: '备注', en: 'Remark', ja: '備考' }, placeholderI18n: { zh: '选填', en: 'Optional', ja: '任意' } })
    ],
    status: COMMON_STATUS_ENABLE,
    remark: '考勤-外出'
  }
]

// 流程 key 与表单在 ATTENDANCE_FORMS 中的下标对应（含多语言，便于 App 按 lang 展示）
export const ATTENDANCE_MODELS = [
  { key: 'attendance_leave', name: '请假申请', formIndex: 0, nameI18n: '{"zh":"请假申请","en":"Leave Request","ja":"休暇申請"}', descriptionI18n: '{"zh":"考勤-请假申请","en":"Attendance - Leave","ja":"勤怠-休暇申請"}' },
  { key: 'attendance_trip', name: '出差申请', formIndex: 1, nameI18n: '{"zh":"出差申请","en":"Business Trip","ja":"出張申請"}', descriptionI18n: '{"zh":"考勤-出差申请","en":"Attendance - Trip","ja":"勤怠-出張申請"}' },
  { key: 'attendance_overtime', name: '加班申请', formIndex: 2, nameI18n: '{"zh":"加班申请","en":"Overtime Request","ja":"残業申請"}', descriptionI18n: '{"zh":"考勤-加班申请","en":"Attendance - Overtime","ja":"勤怠-残業申請"}' },
  { key: 'attendance_correction', name: '补卡申请', formIndex: 3, nameI18n: '{"zh":"补卡申请","en":"Punch Card","ja":"打刻申請"}', descriptionI18n: '{"zh":"考勤-补卡申请","en":"Attendance - Punch correction","ja":"勤怠-打刻申請"}' },
  { key: 'attendance_outside', name: '外出申请', formIndex: 4, nameI18n: '{"zh":"外出申请","en":"Outing Request","ja":"外出申請"}', descriptionI18n: '{"zh":"考勤-外出申请","en":"Attendance - Outing","ja":"勤怠-外出申請"}' }
]

/** 审批策略：发起人连续多级部门负责人（员工→直属主管→上级…；主管发起→再上一级开始） */
const CANDIDATE_STRATEGY_START_USER_MULTI_LEVEL_DEPT_LEADER = 38
/** 部门层级数（从发起人部门向上取几级负责人） */
const DEPT_LEADER_LEVEL = 5

// 考勤审批通过后回写考勤数据：任务监听器委托给后端 Spring Bean，后端需实现并注册同名 Bean
const ATTENDANCE_TASK_LISTENER_BEAN = 'bpmAttendanceApprovalTaskListener'

// 最小 BPMN 2.0（开始 -> 用户任务「审批」-> 结束），含 DI、表单绑定、审批人策略、任务监听器
// 审批人策略使用 flowable 的 UserTask 属性 candidateStrategy/candidateParam，否则部署校验会报「未配置审批人」
// 任务监听器 event=complete：审批通过时由后端 Bean 回写 daily/record/correction（见 ATTENDANCE_DESIGN 7.1.1）
export function getMinimalBpmnXml(processKey: string, processName: string, formId: number): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL" xmlns:bpmndi="http://www.omg.org/spec/BPMN/20100524/DI" xmlns:dc="http://www.omg.org/spec/DD/20100524/DC" xmlns:di="http://www.omg.org/spec/DD/20100524/DI" xmlns:flowable="http://flowable.org/bpmn" id="Definitions_1" targetNamespace="http://flowable.org/bpmn">
  <bpmn:process id="${processKey}" name="${processName}" isExecutable="true">
    <bpmn:startEvent id="StartEvent_1" name="开始"/>
    <bpmn:userTask id="UserTask_1" name="审批" flowable:formKey="${formId}" flowable:candidateStrategy="${CANDIDATE_STRATEGY_START_USER_MULTI_LEVEL_DEPT_LEADER}" flowable:candidateParam="${DEPT_LEADER_LEVEL}">
      <bpmn:extensionElements>
        <flowable:CandidateStrategy>${CANDIDATE_STRATEGY_START_USER_MULTI_LEVEL_DEPT_LEADER}</flowable:CandidateStrategy>
        <flowable:CandidateParam>${DEPT_LEADER_LEVEL}</flowable:CandidateParam>
        <flowable:taskListener event="complete" delegateExpression="\${${ATTENDANCE_TASK_LISTENER_BEAN}}" id="attendanceWriteBackListener"/>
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
