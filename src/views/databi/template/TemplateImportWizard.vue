<template>
  <Dialog v-model="dialogVisible" title="应用模板" width="750px">
    <el-steps :active="currentStep" finish-status="success" align-center class="mb-24px">
      <el-step title="选择数据源" />
      <el-step title="字段映射" />
      <el-step title="确认创建" />
    </el-steps>

    <div v-loading="loading" class="wizard-content">
      <!-- 步骤1：选择数据源 -->
      <div v-if="currentStep === 0">
        <el-alert
          v-if="localFileMode"
          :title="`已加载本地模板：${template?.name}`"
          type="success"
          :closable="false"
          class="mb-16px"
        />
        <div class="flex justify-end mb-8px">
          <input
            ref="fileInput"
            type="file"
            accept=".DET2,.DET2APP,.json"
            style="display: none"
            @change="handleLocalFileChange"
          />
          <el-button size="small" @click="triggerLocalImport">
            <Icon icon="ep:upload" class="mr-4px" />
            从本地文件导入 (.DET2/.DET2APP)
          </el-button>
        </div>
        <el-form label-width="100px">
          <el-form-item label="目标数据源" required>
            <el-select
              v-model="formData.datasourceId"
              placeholder="请选择数据源"
              filterable
              class="!w-full"
              @change="handleDatasourceChange"
            >
              <el-option
                v-for="ds in datasourceList"
                :key="ds.id"
                :label="ds.name"
                :value="ds.id"
              />
            </el-select>
          </el-form-item>
        </el-form>
        <el-empty v-if="datasourceList.length === 0" description="暂无可用数据源" />
      </div>

      <!-- 步骤2：字段映射 -->
      <div v-if="currentStep === 1">
        <el-alert
          title="请将模板字段映射到目标数据源的字段，同名字段已自动匹配"
          type="info"
          :closable="false"
          class="mb-16px"
        />
        <el-table :data="fieldMappings" border>
          <el-table-column label="模板字段" prop="sourceField" min-width="180">
            <template #default="{ row }">
              <div class="flex items-center gap-4px">
                <el-tag size="small" type="info">{{ row.sourceType }}</el-tag>
                <span>{{ row.sourceField }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="" width="60" align="center">
            <template #default>
              <Icon icon="ep:right" :size="16" />
            </template>
          </el-table-column>
          <el-table-column label="目标字段" min-width="200">
            <template #default="{ row }">
              <el-select
                v-model="row.targetField"
                placeholder="请选择目标字段"
                filterable
                clearable
                class="!w-full"
              >
                <el-option
                  v-for="field in targetFields"
                  :key="field.fieldName"
                  :label="`${field.fieldName}${field.fieldComment ? ' (' + field.fieldComment + ')' : ''}`"
                  :value="field.fieldName"
                />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column label="匹配状态" width="100" align="center">
            <template #default="{ row }">
              <el-tag :type="row.targetField ? 'success' : 'danger'" size="small">
                {{ row.targetField ? '已匹配' : '未匹配' }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 步骤3：确认创建 -->
      <div v-if="currentStep === 2">
        <el-form label-width="100px">
          <el-form-item label="名称" required>
            <el-input v-model="formData.name" placeholder="请输入名称" />
          </el-form-item>
        </el-form>
        <el-descriptions title="创建概要" :column="1" border class="mt-16px">
          <el-descriptions-item label="模板">{{ template?.name }}</el-descriptions-item>
          <el-descriptions-item label="分类">
            {{ template?.category === 'dashboard' ? '仪表盘' : '大屏' }}
          </el-descriptions-item>
          <el-descriptions-item label="目标数据源">
            {{ datasourceList.find((d) => d.id === formData.datasourceId)?.name }}
          </el-descriptions-item>
          <el-descriptions-item label="字段映射">
            {{ fieldMappings.filter((m) => m.targetField).length }} / {{ fieldMappings.length }} 已映射
          </el-descriptions-item>
        </el-descriptions>
      </div>
    </div>

    <template #footer>
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button v-if="currentStep > 0" @click="currentStep--">上一步</el-button>
      <el-button
        v-if="currentStep < 2"
        type="primary"
        :disabled="!canNext"
        @click="handleNext"
      >
        下一步
      </el-button>
      <el-button
        v-if="currentStep === 2"
        type="primary"
        :loading="submitting"
        @click="handleConfirm"
      >
        确认创建
      </el-button>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import { TemplateApi, TemplateVO } from '@/api/databi/template'
import { DatasourceApi, DatasourceVO, FieldMetaVO } from '@/api/databi/datasource'

defineOptions({ name: 'DatabiTemplateImportWizard' })

const message = useMessage()
const emit = defineEmits(['success'])

const dialogVisible = ref(false)
const loading = ref(false)
const submitting = ref(false)
const currentStep = ref(0)
const template = ref<TemplateVO | null>(null)
const datasourceList = ref<DatasourceVO[]>([])
const targetFields = ref<FieldMetaVO[]>([])

interface FieldMapping {
  sourceField: string
  sourceType: string
  targetField: string
}

const fieldMappings = ref<FieldMapping[]>([])

const formData = reactive({
  datasourceId: undefined as number | undefined,
  name: ''
})

/** 解析 snapshotData（后端可能返回字符串或已是对象） */
const parseSnapshot = (raw: any): any => {
  if (!raw) return null
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw)
    } catch {
      return null
    }
  }
  return raw
}

/** 从快照中提取字段定义
 *  兼容多种来源：
 *  1) 平台导出快照 { fields: [...] }
 *  2) DataEase .DET2 文件 { componentData: [{ propValue: { ... }, ... }], canvasViewInfo: { [id]: { xAxis, yAxis, ... } } }
 */
const extractFieldsFromSnapshot = (snap: any): any[] => {
  if (!snap) return []
  // 情形 1：平台自己的 fields 数组
  if (snap.fields && Array.isArray(snap.fields)) return snap.fields
  // 情形 2：DataEase 风格，扫描 canvasViewInfo 里所有 xAxis/yAxis 字段
  const fields: any[] = []
  const seen = new Set<string>()
  const pushField = (f: any) => {
    if (!f) return
    const name = f.dataeaseName || f.originName || f.name || f.alias
    if (!name || seen.has(name)) return
    seen.add(name)
    fields.push({
      name,
      type: f.deType !== undefined ? deTypeToStr(f.deType) : f.fieldType || 'string'
    })
  }
  const cvi = snap.canvasViewInfo || snap.views || {}
  Object.values(cvi).forEach((view: any) => {
    ;(view?.xAxis || []).forEach(pushField)
    ;(view?.xAxisExt || []).forEach(pushField)
    ;(view?.yAxis || []).forEach(pushField)
    ;(view?.yAxisExt || []).forEach(pushField)
    ;(view?.extBubble || []).forEach(pushField)
    ;(view?.customFilter || []).forEach(pushField)
  })
  return fields
}

/** DataEase deType: 0文本 1时间 2整数 3小数 4布尔 5地理坐标 */
const deTypeToStr = (t: number): string => {
  const map = ['string', 'datetime', 'integer', 'decimal', 'boolean', 'geo']
  return map[t] || 'string'
}

/** 从本地 .DET2 文件导入模板（不经过后端） */
const fileInput = ref<HTMLInputElement | null>(null)
const triggerLocalImport = () => {
  fileInput.value?.click()
}
const handleLocalFileChange = async (ev: Event) => {
  const target = ev.target as HTMLInputElement
  const file = target.files?.[0]
  target.value = ''
  if (!file) return
  try {
    const text = await file.text()
    const parsed = JSON.parse(text)
    // 构造一个"伪 TemplateVO"供后续步骤复用
    template.value = {
      id: undefined,
      name: parsed.name || file.name.replace(/\.(DET2|DET2APP)$/i, ''),
      category: parsed.dvType === 'dataV' ? 'screen' : 'dashboard',
      snapshotData: JSON.stringify({
        canvasStyleData: parsed.canvasStyleData,
        componentData: parsed.componentData,
        canvasViewInfo: parsed.canvasViewInfo,
        dynamicData: parsed.dynamicData,
        appData: parsed.appData,
        staticResource: parsed.staticResource
      })
    } as TemplateVO
    formData.name = `${template.value.name} - 副本`
    localFileMode.value = true
    message.success(`已加载本地模板：${template.value.name}`)
  } catch (e: any) {
    message.error('文件解析失败，请确认是有效的 .DET2/.DET2APP 模板文件')
  }
}
const localFileMode = ref(false)

const canNext = computed(() => {
  if (currentStep.value === 0) return !!formData.datasourceId
  if (currentStep.value === 1) return fieldMappings.value.some((m) => m.targetField)
  return true
})

/** 打开弹窗 */
const open = async (tpl: TemplateVO | null) => {
  template.value = tpl
  formData.name = tpl ? `${tpl.name} - 副本` : ''
  formData.datasourceId = undefined
  currentStep.value = 0
  fieldMappings.value = []
  targetFields.value = []
  localFileMode.value = !tpl
  dialogVisible.value = true
  await loadDatasourceList()
}

/** 加载数据源列表 */
const loadDatasourceList = async () => {
  loading.value = true
  try {
    datasourceList.value = await DatasourceApi.getDatasourceList()
  } finally {
    loading.value = false
  }
}

/** 数据源变更 */
const handleDatasourceChange = async () => {
  if (!formData.datasourceId) return
  loading.value = true
  try {
    const tables = await DatasourceApi.getTables(formData.datasourceId)
    // 合并所有表的字段
    const allFields: FieldMetaVO[] = []
    for (const table of tables) {
      const fields = await DatasourceApi.getFields(formData.datasourceId!, table.tableName)
      allFields.push(...fields)
    }
    // 字段名去重（同名合并）
    const seen = new Set<string>()
    targetFields.value = allFields.filter((f) => {
      if (seen.has(f.fieldName)) return false
      seen.add(f.fieldName)
      return true
    })
  } finally {
    loading.value = false
  }
}

/** 下一步 */
const handleNext = async () => {
  if (currentStep.value === 0) {
    // 进入字段映射，解析模板快照中的字段（snapshotData 为 JSON 字符串）
    const sourceFields: FieldMapping[] = []
    const snapshot = parseSnapshot(template.value?.snapshotData)
    const rawFields = extractFieldsFromSnapshot(snapshot)
    rawFields.forEach((f: any) => {
      const name = f.name || f.originName || f.alias || f.fieldName
      if (!name) return
      sourceFields.push({
        sourceField: name,
        sourceType: f.type || f.fieldType || 'string',
        targetField: ''
      })
    })
    // 自动匹配同名字段
    sourceFields.forEach((sf) => {
      const match = targetFields.value.find(
        (tf) => tf.fieldName.toLowerCase() === sf.sourceField.toLowerCase()
      )
      if (match) {
        sf.targetField = match.fieldName
      }
    })
    fieldMappings.value = sourceFields
  }
  currentStep.value++
}

/** 确认创建 */
const handleConfirm = async () => {
  if (!formData.name.trim()) {
    message.warning('请输入名称')
    return
  }
  submitting.value = true
  try {
    const mapping: Record<string, string> = {}
    fieldMappings.value.forEach((m) => {
      if (m.targetField) {
        mapping[m.sourceField] = m.targetField
      }
    })
    let templateId = template.value!.id
    // 本地文件模式：先创建模板，再应用
    if (localFileMode.value || !templateId) {
      const created: any = await TemplateApi.createTemplate({
        name: formData.name,
        category: template.value?.category || 'dashboard',
        snapshotData: template.value?.snapshotData,
        description: '从本地文件导入'
      } as TemplateVO)
      templateId = typeof created === 'number' ? created : created?.id
      if (!templateId) {
        throw new Error('创建模板失败，未返回 ID')
      }
    }
    await TemplateApi.applyTemplate({
      templateId: templateId!,
      datasourceId: formData.datasourceId!,
      fieldMapping: mapping
    })
    message.success('模板应用成功')
    dialogVisible.value = false
    emit('success')
  } catch (e: any) {
    message.error(e?.message || '应用模板失败')
  } finally {
    submitting.value = false
  }
}

defineExpose({ open })
</script>

<style lang="scss" scoped>
.wizard-content {
  min-height: 300px;
}
</style>
