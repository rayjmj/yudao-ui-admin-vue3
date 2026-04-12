/** 发起申请：无自定义 icon 时的展示（语义图标 + 色调） */

export type BpmProcessIconTone = 'ocean' | 'teal' | 'violet' | 'amber' | 'rose' | 'slate'

export interface BpmProcessDefinitionVisual {
  icon: string
  tone: BpmProcessIconTone
}

const TONES: BpmProcessIconTone[] = ['ocean', 'teal', 'violet', 'amber', 'rose', 'slate']

/** 与 i18n workplace.todoMixCategory.{categoryKey} 对应，供工作台图表等按流程名关键词翻译 */
const RULES: { keys: string[]; icon: string; tone: BpmProcessIconTone; categoryKey: string }[] = [
  { keys: ['请假', '休假', '年假', 'leave'], icon: 'ep:calendar', tone: 'ocean', categoryKey: 'leave' },
  { keys: ['出差', '外出', '公出', 'trip', 'travel'], icon: 'ep:promotion', tone: 'teal', categoryKey: 'trip' },
  { keys: ['加班', 'overtime'], icon: 'ep:timer', tone: 'violet', categoryKey: 'overtime' },
  { keys: ['补卡', '打卡'], icon: 'ep:circle-check', tone: 'amber', categoryKey: 'punch' },
  { keys: ['付款', '支付', '打款', 'payment'], icon: 'ep:credit-card', tone: 'ocean', categoryKey: 'payment' },
  { keys: ['用印', '印章', '公章', 'seal'], icon: 'ep:stamp', tone: 'violet', categoryKey: 'seal' },
  { keys: ['报销', '费用', 'expense', 'reimburse'], icon: 'ep:coin', tone: 'amber', categoryKey: 'expense' },
  { keys: ['调动', '异动', '转岗', 'transfer'], icon: 'ep:sort', tone: 'teal', categoryKey: 'transfer' },
  { keys: ['招聘', '录用', 'recruit'], icon: 'ep:user', tone: 'ocean', categoryKey: 'recruit' },
  { keys: ['离职', '辞职', 'resign'], icon: 'ep:switch-button', tone: 'slate', categoryKey: 'resign' },
  { keys: ['绩效', '考核', 'performance'], icon: 'ep:data-analysis', tone: 'violet', categoryKey: 'performance' },
  { keys: ['薪酬', '工资', '薪资', '调薪', 'payroll', 'salary'], icon: 'ep:money', tone: 'amber', categoryKey: 'payroll' },
  { keys: ['月报', '发薪', '发薪日'], icon: 'ep:document', tone: 'slate', categoryKey: 'payrollReport' },
  { keys: ['不良', '事件', '报备', '召回', '投诉', '质量', 'incident'], icon: 'ep:warning-filled', tone: 'rose', categoryKey: 'incident' },
  { keys: ['开票', '发票', 'invoice'], icon: 'ep:tickets', tone: 'teal', categoryKey: 'invoice' },
  { keys: ['质检', '检验', 'qc'], icon: 'ep:view', tone: 'ocean', categoryKey: 'qc' },
  { keys: ['合同', '协议', 'contract'], icon: 'ep:document-checked', tone: 'slate', categoryKey: 'contract' },
  { keys: ['采购', '订货', 'purchase'], icon: 'ep:shopping-cart', tone: 'teal', categoryKey: 'purchase' },
  { keys: ['入库', '出库', '库存', 'stock'], icon: 'ep:box', tone: 'violet', categoryKey: 'stock' },
  { keys: ['onboard', '入职'], icon: 'ep:user', tone: 'ocean', categoryKey: 'onboard' }
]

function pickToneByName(name: string): BpmProcessIconTone {
  let h = 0
  for (let i = 0; i < name.length; i++) {
    h = (h * 31 + name.charCodeAt(i)) | 0
  }
  return TONES[Math.abs(h) % TONES.length]
}

/**
 * 按流程展示名匹配分类键（与 workplace.todoMixCategory.* 对应）；无匹配返回 null。
 */
export function matchProcessNameCategoryKey(name: string): string | null {
  const n = name?.trim() || ''
  const lower = n.toLowerCase()
  for (const rule of RULES) {
    for (const key of rule.keys) {
      if (!key.length) continue
      if (n.includes(key) || lower.includes(key.toLowerCase())) {
        return rule.categoryKey
      }
    }
  }
  return null
}

/**
 * 根据流程名称推断图标与色板；无匹配时用文档类图标 + 名称哈希色。
 */
export function getProcessDefinitionVisual(name: string): BpmProcessDefinitionVisual {
  const n = name?.trim() || ''
  const lower = n.toLowerCase()

  for (const rule of RULES) {
    for (const key of rule.keys) {
      if (!key.length) continue
      if (n.includes(key) || lower.includes(key.toLowerCase())) {
        return { icon: rule.icon, tone: rule.tone }
      }
    }
  }

  return {
    icon: 'ep:document',
    tone: pickToneByName(n || 'default')
  }
}
