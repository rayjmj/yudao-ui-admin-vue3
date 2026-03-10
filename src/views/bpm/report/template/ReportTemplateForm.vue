<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="800px">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('bpm.reportTemplate.form.name')" prop="name">
            <el-input
              v-model="formData.name"
              :placeholder="t('bpm.reportTemplate.form.namePlaceholder')"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('bpm.reportTemplate.form.type')" prop="type">
            <el-select
              v-model="formData.type"
              :placeholder="t('bpm.reportTemplate.form.typePlaceholder')"
              class="!w-full"
            >
              <el-option
                v-for="item in typeOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item :label="t('bpm.reportTemplate.form.nameI18nLabel')" prop="nameI18n">
            <el-input
              v-model="formData.nameI18n"
              type="textarea"
              :rows="2"
              :placeholder="t('bpm.reportTemplate.form.nameI18nPlaceholder')"
            />
            <div class="text-gray-500 text-12px mt-1">
              {{ t('bpm.reportTemplate.form.nameI18nTip') }}
            </div>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('bpm.reportTemplate.form.icon')" prop="icon">
            <el-input
              v-model="formData.icon"
              :placeholder="t('bpm.reportTemplate.form.iconPlaceholder')"
            />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item :label="t('bpm.reportTemplate.form.sort')" prop="sort">
            <el-input-number
              v-model="formData.sort"
              :min="0"
              controls-position="right"
              class="!w-full"
            />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item :label="t('bpm.reportTemplate.form.status')" prop="status">
            <el-radio-group v-model="formData.status">
              <el-radio :value="0">{{ t('bpm.reportTemplate.form.statusEnabled') }}</el-radio>
              <el-radio :value="1">{{ t('bpm.reportTemplate.form.statusDisabled') }}</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item :label="t('bpm.reportTemplate.form.description')" prop="description">
        <el-input
          v-model="formData.description"
          type="textarea"
          :rows="2"
          :placeholder="t('bpm.reportTemplate.form.descriptionPlaceholder')"
        />
      </el-form-item>
      <el-form-item :label="t('bpm.reportTemplate.form.descriptionI18nLabel')" prop="descriptionI18n">
        <el-input
          v-model="formData.descriptionI18n"
          type="textarea"
          :rows="2"
          :placeholder="t('bpm.reportTemplate.form.descriptionI18nPlaceholder')"
        />
        <div class="text-gray-500 text-12px mt-1">
          {{ t('bpm.reportTemplate.form.descriptionI18nTip') }}
        </div>
      </el-form-item>

      <!-- 字段设计器 -->
      <el-form-item :label="t('bpm.reportTemplate.field.title')" prop="fields">
        <div class="w-full">
          <el-table :data="formData.fields" border size="small" class="mb-10px">
            <el-table-column :label="t('bpm.reportTemplate.field.key')" width="140">
              <template #default="{ row }">
                <el-input v-model="row.key" placeholder="key" size="small" />
              </template>
            </el-table-column>
            <el-table-column :label="t('bpm.reportTemplate.field.label')" width="140">
              <template #default="{ row }">
                <el-input v-model="row.label" :placeholder="t('bpm.reportTemplate.field.label')" size="small" />
              </template>
            </el-table-column>
            <el-table-column :label="t('bpm.reportTemplate.field.type')" width="120">
              <template #default="{ row }">
                <el-select
                  v-model="row.type"
                  :placeholder="t('bpm.reportTemplate.field.typePlaceholder')"
                  size="small"
                >
                  <el-option :label="t('bpm.reportTemplate.field.typeTextarea')" value="textarea" />
                  <el-option :label="t('bpm.reportTemplate.field.typeText')" value="text" />
                  <el-option :label="t('bpm.reportTemplate.field.typeNumber')" value="number" />
                  <el-option :label="t('bpm.reportTemplate.field.typeImages')" value="images" />
                  <el-option :label="t('bpm.reportTemplate.field.typeDate')" value="date" />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column :label="t('bpm.reportTemplate.field.required')" width="60" align="center">
              <template #default="{ row }">
                <el-checkbox v-model="row.required" />
              </template>
            </el-table-column>
            <el-table-column :label="t('bpm.reportTemplate.field.placeholder')" min-width="140">
              <template #default="{ row }">
                <el-input v-model="row.placeholder" placeholder="placeholder" size="small" />
              </template>
            </el-table-column>
            <el-table-column :label="t('bpm.reportTemplate.field.labelI18n')" min-width="160">
              <template #default="{ row }">
                <el-input v-model="row.labelI18n" type="textarea" :autosize="{ minRows: 1, maxRows: 2 }" placeholder='{"zh":"","en":"","ja":""}' size="small" />
              </template>
            </el-table-column>
            <el-table-column :label="t('bpm.reportTemplate.field.placeholderI18n')" min-width="160">
              <template #default="{ row }">
                <el-input v-model="row.placeholderI18n" type="textarea" :autosize="{ minRows: 1, maxRows: 2 }" placeholder='{"zh":"","en":"","ja":""}' size="small" />
              </template>
            </el-table-column>
            <el-table-column :label="t('bpm.reportTemplate.field.unit')" width="80">
              <template #default="{ row }">
                <el-input
                  v-model="row.unit"
                  :placeholder="t('bpm.reportTemplate.field.unitPlaceholder')"
                  size="small"
                  v-if="row.type === 'number'"
                />
                <span v-else>-</span>
              </template>
            </el-table-column>
            <el-table-column :label="t('bpm.reportTemplate.field.actions')" width="80" align="center">
              <template #default="{ $index }">
                <el-button link type="primary" size="small" @click="moveFieldUp($index)" :disabled="$index === 0">
                  <Icon icon="ep:top" />
                </el-button>
                <el-button link type="danger" size="small" @click="removeField($index)">
                  <Icon icon="ep:delete" />
                </el-button>
              </template>
            </el-table-column>
          </el-table>
          <el-button type="primary" plain size="small" @click="addField">
            <Icon icon="ep:plus" class="mr-3px" />{{ t('bpm.reportTemplate.field.add') }}
          </el-button>
        </div>
      </el-form-item>

      <!-- 提醒设置 -->
      <el-divider content-position="left">
        {{ t('bpm.reportTemplate.remind.sectionTitle') }}
      </el-divider>
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item :label="t('bpm.reportTemplate.remind.enabled')" prop="remindEnabled">
            <el-switch v-model="formData.remindEnabled" />
          </el-form-item>
        </el-col>
        <el-col :span="8" v-if="formData.remindEnabled">
          <el-form-item :label="t('bpm.reportTemplate.remind.time')">
            <el-time-select
              v-model="formData.remindTime"
              :start="'06:00'"
              :step="'00:30'"
              :end="'23:30'"
              :placeholder="t('bpm.reportTemplate.remind.timePlaceholder')"
            />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">
        {{ t('common.ok') }}
      </el-button>
      <el-button @click="dialogVisible = false">
        {{ t('common.cancel') }}
      </el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ReportTemplateApi, ReportTemplateVO, TemplateField } from '@/api/bpm/report/template'

defineOptions({ name: 'ReportTemplateForm' })

const { t } = useI18n()
const message = useMessage()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<ReportTemplateVO>({
  id: undefined,
  name: '',
  nameI18n: undefined,
  type: 1,
  icon: '',
  description: '',
  descriptionI18n: undefined,
  fields: [],
  defaultReceiverIds: [],
  remindEnabled: false,
  remindCron: '',
  remindTime: '',
  status: 0,
  sort: 0
})
const formRules = reactive({
  name: [{ required: true, message: t('bpm.reportTemplate.form.nameRequired'), trigger: 'blur' }],
  type: [{ required: true, message: t('bpm.reportTemplate.form.typeRequired'), trigger: 'change' }],
  status: [{ required: true, message: t('bpm.reportTemplate.form.statusRequired'), trigger: 'change' }],
  sort: [{ required: true, message: t('bpm.reportTemplate.form.sortRequired'), trigger: 'blur' }]
})
const formRef = ref()

/** 类型选项 */
const typeOptions = [
  { label: t('bpm.reportTemplate.type.daily'), value: 1 },
  { label: t('bpm.reportTemplate.type.weekly'), value: 2 },
  { label: t('bpm.reportTemplate.type.monthly'), value: 3 },
  { label: t('bpm.reportTemplate.type.custom'), value: 4 },
  { label: t('bpm.reportTemplate.type.business'), value: 5 },
  { label: t('bpm.reportTemplate.type.sales'), value: 6 }
]

/** 添加字段 */
const addField = () => {
  formData.value.fields.push({
    key: '',
    label: '',
    labelI18n: undefined,
    type: 'textarea',
    required: false,
    placeholder: '',
    placeholderI18n: undefined,
    unit: '',
    maxCount: undefined
  })
}

/** 删除字段 */
const removeField = (index: number) => {
  formData.value.fields.splice(index, 1)
}

/** 上移字段 */
const moveFieldUp = (index: number) => {
  if (index === 0) return
  const fields = formData.value.fields
  ;[fields[index - 1], fields[index]] = [fields[index], fields[index - 1]]
}

/** 接口返回的 i18n 可能是对象，转为 JSON 字符串供表单项显示 */
function normalizeI18nForForm(data: ReportTemplateVO) {
  if (data.nameI18n != null && typeof data.nameI18n === 'object') {
    data.nameI18n = JSON.stringify(data.nameI18n, null, 2)
  }
  if (data.descriptionI18n != null && typeof data.descriptionI18n === 'object') {
    data.descriptionI18n = JSON.stringify(data.descriptionI18n, null, 2)
  }
  if (Array.isArray(data.fields)) {
    data.fields.forEach((f) => {
      if (f.labelI18n != null && typeof f.labelI18n === 'object') {
        f.labelI18n = JSON.stringify(f.labelI18n, null, 2) as any
      }
      if (f.placeholderI18n != null && typeof f.placeholderI18n === 'object') {
        f.placeholderI18n = JSON.stringify(f.placeholderI18n, null, 2) as any
      }
    })
  }
}

/** 提交前：模板级 i18n 保持 JSON 字符串（SaveReqVO 要求 String）；字段级 i18n 解析为对象（TemplateField 要求 Map） */
function normalizeI18nForSubmit(data: ReportTemplateVO) {
  if (Array.isArray(data.fields)) {
    data.fields.forEach((f) => {
      if (typeof f.labelI18n === 'string' && f.labelI18n.trim()) {
        try {
          f.labelI18n = JSON.parse(f.labelI18n) as any
        } catch (_) {}
      }
      if (typeof f.placeholderI18n === 'string' && f.placeholderI18n.trim()) {
        try {
          f.placeholderI18n = JSON.parse(f.placeholderI18n) as any
        } catch (_) {}
      }
    })
  }
}

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value =
    type === 'create'
      ? t('bpm.reportTemplate.dialog.createTitle')
      : t('bpm.reportTemplate.dialog.updateTitle')
  formType.value = type
  resetForm()
  if (id) {
    formLoading.value = true
    try {
      formData.value = await ReportTemplateApi.getTemplate(id)
      normalizeI18nForForm(formData.value)
    } finally {
      formLoading.value = false
    }
  }
}
defineExpose({ open })

/** 提交表单 */
const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = JSON.parse(JSON.stringify(formData.value)) as ReportTemplateVO
    normalizeI18nForSubmit(data)
    if (formType.value === 'create') {
      await ReportTemplateApi.createTemplate(data)
      message.success(t('common.createSuccess'))
    } else {
      await ReportTemplateApi.updateTemplate(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    id: undefined,
    name: '',
    nameI18n: undefined,
    type: 1,
    icon: '',
    description: '',
    descriptionI18n: undefined,
    fields: [],
    defaultReceiverIds: [],
    remindEnabled: false,
    remindCron: '',
    remindTime: '',
    status: 0,
    sort: 0
  }
  formRef.value?.resetFields()
}
</script>
