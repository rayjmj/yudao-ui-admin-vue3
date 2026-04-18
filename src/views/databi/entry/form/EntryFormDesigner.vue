<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="1100px" :fullscreen="isFullscreen">
    <div class="designer-container" v-loading="formLoading">
      <el-row :gutter="16" class="h-full">
        <!-- 左侧：字段类型 -->
        <el-col :span="5">
          <div class="panel">
            <div class="panel-header">可用字段类型</div>
            <div class="field-types">
              <div
                v-for="ft in fieldTypes"
                :key="ft.type"
                class="field-type-item"
                draggable="true"
                @dragstart="handleDragStart($event, ft)"
              >
                <Icon :icon="ft.icon" class="mr-8px" />
                <span>{{ ft.label }}</span>
              </div>
            </div>
          </div>
        </el-col>

        <!-- 中间：表单预览 -->
        <el-col :span="12">
          <div class="panel">
            <div class="panel-header">
              表单预览
              <el-button link type="primary" @click="isFullscreen = !isFullscreen" class="float-right">
                <Icon :icon="isFullscreen ? 'ep:copy-document' : 'ep:full-screen'" />
              </el-button>
            </div>
            <div
              class="form-preview"
              @drop="handleDrop"
              @dragover.prevent
            >
              <el-empty v-if="formFields.length === 0" description="拖拽字段到此处" />
              <div
                v-for="(field, index) in formFields"
                :key="field.key"
                class="form-field-item"
                :class="{ active: selectedFieldIndex === index }"
                @click="selectField(index)"
              >
                <div class="field-item-header">
                  <span>{{ field.label || field.type }}</span>
                  <el-button
                    link
                    type="danger"
                    @click.stop="removeField(index)"
                  >
                    <Icon icon="ep:delete" />
                  </el-button>
                </div>
                <div class="field-item-body">
                  <el-input v-if="field.type === 'text'" :placeholder="field.label" disabled />
                  <el-input-number v-else-if="field.type === 'number'" :placeholder="field.label" disabled class="!w-full" />
                  <el-date-picker v-else-if="field.type === 'date'" :placeholder="field.label" disabled class="!w-full" />
                  <el-select v-else-if="field.type === 'select'" :placeholder="field.label" disabled class="!w-full" />
                  <el-input v-else-if="field.type === 'textarea'" type="textarea" :placeholder="field.label" disabled />
                  <el-checkbox v-else-if="field.type === 'checkbox'" disabled>{{ field.label }}</el-checkbox>
                  <el-radio v-else-if="field.type === 'radio'" disabled>{{ field.label }}</el-radio>
                </div>
                <div class="field-item-footer" v-if="field.required">
                  <el-tag size="small" type="danger">必填</el-tag>
                </div>
              </div>
            </div>
          </div>
        </el-col>

        <!-- 右侧：字段属性 + 数据配置 -->
        <el-col :span="7" class="right-col">
          <div class="panel panel--top">
            <div class="panel-header">字段属性</div>
            <div class="field-properties" v-if="selectedField">
              <el-form label-width="80px" size="small">
                <el-form-item label="标签">
                  <el-input v-model="selectedField.label" />
                </el-form-item>
                <el-form-item label="必填">
                  <el-switch v-model="selectedField.required" />
                </el-form-item>
                <el-form-item label="默认值">
                  <el-input v-model="selectedField.defaultValue" />
                </el-form-item>
                <el-form-item label="校验规则">
                  <el-input v-model="selectedField.validation" placeholder="正则表达式" />
                </el-form-item>
                <el-form-item label="选项" v-if="['select', 'radio', 'checkbox'].includes(selectedField.type)">
                  <el-input
                    v-model="selectedField.optionsText"
                    type="textarea"
                    :rows="3"
                    placeholder="每行一个选项"
                  />
                </el-form-item>
              </el-form>
            </div>
            <el-empty v-else description="请选择字段" />
          </div>

          <!-- 底部：数据源配置 -->
          <div class="panel panel--bottom">
            <div class="panel-header">数据配置</div>
            <el-form label-width="80px" size="small" class="p-12px">
              <el-form-item label="数据源">
                <el-select
                  v-model="formConfig.datasourceId"
                  placeholder="请选择"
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
              <el-form-item label="目标表">
                <el-select
                  v-model="formConfig.targetTable"
                  placeholder="请选择"
                  filterable
                  class="!w-full"
                >
                  <el-option
                    v-for="table in tableList"
                    :key="table.tableName"
                    :label="`${table.tableName}${table.tableComment ? ' (' + table.tableComment + ')' : ''}`"
                    :value="table.tableName"
                  />
                </el-select>
              </el-form-item>
              <el-form-item label="SQL 模板">
                <el-input
                  v-model="formConfig.submitSqlTemplate"
                  type="textarea"
                  :rows="4"
                  placeholder="INSERT INTO ... VALUES ..."
                />
              </el-form-item>
            </el-form>
          </div>
        </el-col>
      </el-row>
    </div>
    <template #footer>
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" :loading="saving" @click="handleSave">保存</el-button>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import { EntryApi, EntryFormVO } from '@/api/databi/entry'
import { DatasourceApi, type DatasourceVO, type TableMetaVO } from '@/api/databi/datasource'

defineOptions({ name: 'DatabiEntryFormDesigner' })

const message = useMessage()
const emit = defineEmits(['success'])

const dialogVisible = ref(false)
const dialogTitle = ref('设计填报表单')
const formLoading = ref(false)
const saving = ref(false)
const isFullscreen = ref(false)
const formType = ref('create')
const currentFormId = ref<number | undefined>()

interface FormField {
  key: string
  type: string
  label: string
  required: boolean
  defaultValue: string
  validation: string
  optionsText: string
}

const fieldTypes = [
  { type: 'text', label: '文本', icon: 'ep:edit' },
  { type: 'number', label: '数字', icon: 'ep:odometer' },
  { type: 'date', label: '日期', icon: 'ep:calendar' },
  { type: 'select', label: '下拉选择', icon: 'ep:arrow-down' },
  { type: 'textarea', label: '多行文本', icon: 'ep:document' },
  { type: 'checkbox', label: '多选框', icon: 'ep:check' },
  { type: 'radio', label: '单选框', icon: 'ep:select' }
]

const formFields = ref<FormField[]>([])
const selectedFieldIndex = ref(-1)
const datasourceList = ref<DatasourceVO[]>([])
const tableList = ref<TableMetaVO[]>([])

const formConfig = reactive({
  name: '',
  datasourceId: undefined as number | undefined,
  targetTable: '',
  submitSqlTemplate: ''
})

const selectedField = computed(() => {
  if (selectedFieldIndex.value >= 0 && selectedFieldIndex.value < formFields.value.length) {
    return formFields.value[selectedFieldIndex.value]
  }
  return null
})

let fieldCounter = 0

const handleDragStart = (event: DragEvent, ft: { type: string; label: string }) => {
  event.dataTransfer?.setData('text/plain', JSON.stringify(ft))
}

const handleDrop = (event: DragEvent) => {
  event.preventDefault()
  const data = event.dataTransfer?.getData('text/plain')
  if (!data) return
  try {
    const ft = JSON.parse(data)
    formFields.value.push({
      key: `field_${++fieldCounter}`,
      type: ft.type,
      label: ft.label,
      required: false,
      defaultValue: '',
      validation: '',
      optionsText: ''
    })
    selectedFieldIndex.value = formFields.value.length - 1
  } catch {}
}

const selectField = (index: number) => {
  selectedFieldIndex.value = index
}

const removeField = (index: number) => {
  formFields.value.splice(index, 1)
  if (selectedFieldIndex.value >= formFields.value.length) {
    selectedFieldIndex.value = formFields.value.length - 1
  }
}

const handleDatasourceChange = async () => {
  formConfig.targetTable = ''
  tableList.value = []
  if (!formConfig.datasourceId) return
  try {
    tableList.value = await DatasourceApi.getTables(formConfig.datasourceId)
  } catch {}
}

const loadDatasourceList = async () => {
  try {
    datasourceList.value = await DatasourceApi.getDatasourceList()
  } catch {}
}

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  formType.value = type
  currentFormId.value = id
  dialogTitle.value = type === 'create' ? '新建填报表单' : '编辑填报表单'
  formFields.value = []
  selectedFieldIndex.value = -1
  formConfig.name = ''
  formConfig.datasourceId = undefined
  formConfig.targetTable = ''
  formConfig.submitSqlTemplate = ''
  fieldCounter = 0

  await loadDatasourceList()

  if (id) {
    formLoading.value = true
    try {
      const data: EntryFormVO = await EntryApi.getEntryForm(id)
      formConfig.name = data.name
      formConfig.datasourceId = data.datasourceId
      formConfig.targetTable = data.targetTable
      formConfig.submitSqlTemplate = data.submitSqlTemplate || ''
      if (data.formConfig?.fields) {
        formFields.value = data.formConfig.fields
        fieldCounter = formFields.value.length
      }
      if (formConfig.datasourceId) {
        tableList.value = await DatasourceApi.getTables(formConfig.datasourceId)
      }
    } finally {
      formLoading.value = false
    }
  }
}

const handleSave = async () => {
  if (!formConfig.name && formType.value === 'create') {
    const { value } = await ElMessageBox.prompt('请输入表单名称', '表单名称', {
      confirmButtonText: '确定',
      cancelButtonText: '取消'
    })
    formConfig.name = value
  }
  saving.value = true
  try {
    const data: EntryFormVO = {
      id: currentFormId.value,
      name: formConfig.name,
      datasourceId: formConfig.datasourceId!,
      targetTable: formConfig.targetTable,
      submitSqlTemplate: formConfig.submitSqlTemplate,
      formConfig: { fields: formFields.value },
      status: 0
    }
    if (formType.value === 'create') {
      await EntryApi.createEntryForm(data)
      message.success('创建成功')
    } else {
      await EntryApi.updateEntryForm(data)
      message.success('保存成功')
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    saving.value = false
  }
}

defineExpose({ open })
</script>

<style lang="scss" scoped>
.designer-container {
  min-height: 500px;
}

.panel {
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  overflow: auto;

  .panel-header {
    padding: 8px 12px;
    font-weight: 600;
    border-bottom: 1px solid #e4e7ed;
    background: #fafafa;
  }
}

.right-col {
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: 100%;

  .panel--top {
    flex: 1;
    min-height: 0;
    overflow: auto;
  }

  .panel--bottom {
    flex-shrink: 0;
    max-height: 280px;
    overflow: auto;
  }
}

.field-types {
  padding: 8px;

  .field-type-item {
    display: flex;
    align-items: center;
    padding: 8px 12px;
    cursor: grab;
    border: 1px dashed #dcdfe6;
    border-radius: 4px;
    margin-bottom: 8px;
    transition: all 0.2s;

    &:hover {
      border-color: var(--el-color-primary);
      background: var(--el-color-primary-light-9);
    }
  }
}

.form-preview {
  padding: 16px;
  min-height: 400px;

  .form-field-item {
    border: 1px solid #e4e7ed;
    border-radius: 4px;
    padding: 8px 12px;
    margin-bottom: 8px;
    cursor: pointer;
    transition: all 0.2s;

    &.active {
      border-color: var(--el-color-primary);
      box-shadow: 0 0 0 2px var(--el-color-primary-light-8);
    }

    &:hover {
      border-color: var(--el-color-primary);
    }

    .field-item-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 4px;
      font-size: 13px;
      font-weight: 500;
    }

    .field-item-footer {
      margin-top: 4px;
    }
  }
}

.field-properties {
  padding: 12px;
}
</style>
