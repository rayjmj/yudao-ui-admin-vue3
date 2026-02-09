/**
 * 考勤审批流程种子数据（流程分类、流程表单、流程模型）
 * 供「初始化考勤流程」页面调用 API 创建
 */
import type { FormVO } from '@/api/bpm/form'

const COMMON_STATUS_ENABLE = 0

// 流程分类：考勤申请
export const ATTENDANCE_CATEGORY = {
  name: '考勤申请',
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

// 构建 form-create 单条规则（element-ui）
function rule(type: string, field: string, title: string, opts: { required?: boolean; placeholder?: string; type?: string; options?: { label: string; value: string }[] } = {}) {
  const r: Record<string, unknown> = {
    type: type.startsWith('el-') ? type : `el-${type}`,
    field,
    title,
    value: opts.type === 'textarea' ? '' : (opts.options?.[0]?.value ?? ''),
    props: { placeholder: opts.placeholder ?? `请输入${title}` }
  }
  if (opts.required) {
    r.validate = [{ required: true, message: `请填写${title}` }]
  }
  if (opts.type === 'textarea') {
    (r.props as Record<string, string>).type = 'textarea'
  }
  if (opts.options?.length) {
    (r.props as Record<string, unknown>).options = opts.options
  }
  return JSON.stringify(r)
}

// 五个考勤流程的表单定义（name + fields）
export const ATTENDANCE_FORMS: Omit<FormVO, 'id' | 'createTime'>[] = [
  {
    name: '请假申请',
    conf: MIN_FORM_CONF,
    fields: [
      rule('select', 'leaveType', '请假类型', {
        required: true,
        options: [
          { label: '事假', value: '事假' },
          { label: '病假', value: '病假' },
          { label: '年假', value: '年假' },
          { label: '调休', value: '调休' },
          { label: '其他', value: '其他' }
        ]
      }),
      rule('date-picker', 'startTime', '开始时间', { required: true, placeholder: '选择开始时间' }),
      rule('date-picker', 'endTime', '结束时间', { required: true, placeholder: '选择结束时间' }),
      rule('input', 'reason', '请假事由', { required: true, type: 'textarea', placeholder: '请输入请假事由' }),
      rule('input', 'remark', '备注', { placeholder: '选填' })
    ],
    status: COMMON_STATUS_ENABLE,
    remark: '考勤-请假'
  },
  {
    name: '出差申请',
    conf: MIN_FORM_CONF,
    fields: [
      rule('input', 'destination', '出差目的地', { required: true, placeholder: '请输入目的地' }),
      rule('date-picker', 'startTime', '开始时间', { required: true, placeholder: '选择开始时间' }),
      rule('date-picker', 'endTime', '结束时间', { required: true, placeholder: '选择结束时间' }),
      rule('input', 'reason', '出差事由', { required: true, type: 'textarea', placeholder: '请输入出差事由' }),
      rule('input', 'remark', '备注', { placeholder: '选填' })
    ],
    status: COMMON_STATUS_ENABLE,
    remark: '考勤-出差'
  },
  {
    name: '加班申请',
    conf: MIN_FORM_CONF,
    fields: [
      rule('date-picker', 'workDate', '加班日期', { required: true, placeholder: '选择日期' }),
      rule('time-picker', 'startTime', '开始时间', { required: true, placeholder: '选择开始时间' }),
      rule('time-picker', 'endTime', '结束时间', { required: true, placeholder: '选择结束时间' }),
      rule('input', 'reason', '加班事由', { required: true, type: 'textarea', placeholder: '请输入加班事由' }),
      rule('input', 'remark', '备注', { placeholder: '选填' })
    ],
    status: COMMON_STATUS_ENABLE,
    remark: '考勤-加班'
  },
  {
    name: '补卡申请',
    conf: MIN_FORM_CONF,
    fields: [
      rule('select', 'correctionType', '补卡类型', {
        required: true,
        options: [
          { label: '上班补卡', value: '1' },
          { label: '下班补卡', value: '2' }
        ]
      }),
      rule('date-picker', 'attendanceDate', '补卡日期', { required: true, placeholder: '选择补卡日期' }),
      rule('time-picker', 'correctionTime', '补卡时间（声称的实际打卡时间）', { required: true, placeholder: '选择时间' }),
      rule('input', 'reason', '补卡原因', { required: true, type: 'textarea', placeholder: '如：忘记打卡、手机故障等' })
    ],
    status: COMMON_STATUS_ENABLE,
    remark: '考勤-补卡'
  },
  {
    name: '外出申请',
    conf: MIN_FORM_CONF,
    fields: [
      rule('input', 'place', '外出地点', { required: true, placeholder: '请输入外出地点' }),
      rule('date-picker', 'startTime', '开始时间', { required: true, placeholder: '选择开始时间' }),
      rule('date-picker', 'endTime', '结束时间', { required: true, placeholder: '选择结束时间' }),
      rule('input', 'reason', '外出事由', { required: true, type: 'textarea', placeholder: '请输入外出事由' }),
      rule('input', 'remark', '备注', { placeholder: '选填' })
    ],
    status: COMMON_STATUS_ENABLE,
    remark: '考勤-外出'
  }
]

// 流程 key 与表单在 ATTENDANCE_FORMS 中的下标对应
export const ATTENDANCE_MODELS = [
  { key: 'attendance_leave', name: '请假申请', formIndex: 0 },
  { key: 'attendance_trip', name: '出差申请', formIndex: 1 },
  { key: 'attendance_overtime', name: '加班申请', formIndex: 2 },
  { key: 'attendance_correction', name: '补卡申请', formIndex: 3 },
  { key: 'attendance_outside', name: '外出申请', formIndex: 4 }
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
