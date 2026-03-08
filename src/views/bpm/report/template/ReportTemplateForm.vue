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
          <el-form-item label="模板名称" prop="name">
            <el-input v-model="formData.name" placeholder="请输入模板名称" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="类型" prop="type">
            <el-select v-model="formData.type" placeholder="请选择类型" class="!w-full">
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
          <el-form-item label="多语言-模板名称(JSON)" prop="nameI18n">
            <el-input
              v-model="formData.nameI18n"
              type="textarea"
              :rows="2"
              placeholder='{"zh":"日报","en":"Daily Report","ja":"日報"}'
            />
            <div class="text-gray-500 text-12px mt-1">选填，App 等多端按语言展示；zh/en/ja 键</div>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="图标标识" prop="icon">
            <el-input v-model="formData.icon" placeholder="如 daily / weekly" />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="排序" prop="sort">
            <el-input-number v-model="formData.sort" :min="0" controls-position="right" class="!w-full" />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="状态" prop="status">
            <el-radio-group v-model="formData.status">
              <el-radio :value="0">启用</el-radio>
              <el-radio :value="1">禁用</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="模板说明" prop="description">
        <el-input v-model="formData.description" type="textarea" :rows="2" placeholder="请输入模板说明" />
      </el-form-item>
      <el-form-item label="多语言-模板说明(JSON)" prop="descriptionI18n">
        <el-input
          v-model="formData.descriptionI18n"
          type="textarea"
          :rows="2"
          placeholder='{"zh":"每日工作汇报","en":"Daily work report","ja":"日次業務報告"}'
        />
        <div class="text-gray-500 text-12px mt-1">选填，用于 App 等多端按语言展示；zh/en/ja 键</div>
      </el-form-item>

      <!-- 字段设计器 -->
      <el-form-item label="模板字段" prop="fields">
        <div class="w-full">
          <el-table :data="formData.fields" border size="small" class="mb-10px">
            <el-table-column label="字段标识" width="140">
              <template #default="{ row }">
                <el-input v-model="row.key" placeholder="key" size="small" />
              </template>
            </el-table-column>
            <el-table-column label="字段名称" width="140">
              <template #default="{ row }">
                <el-input v-model="row.label" placeholder="显示名称" size="small" />
              </template>
            </el-table-column>
            <el-table-column label="类型" width="120">
              <template #default="{ row }">
                <el-select v-model="row.type" placeholder="类型" size="small">
                  <el-option label="多行文本" value="textarea" />
                  <el-option label="单行文本" value="text" />
                  <el-option label="数字" value="number" />
                  <el-option label="图片" value="images" />
                  <el-option label="日期" value="date" />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column label="必填" width="60" align="center">
              <template #default="{ row }">
                <el-checkbox v-model="row.required" />
              </template>
            </el-table-column>
            <el-table-column label="占位提示" min-width="140">
              <template #default="{ row }">
                <el-input v-model="row.placeholder" placeholder="placeholder" size="small" />
              </template>
            </el-table-column>
            <el-table-column label="字段名多语言(JSON)" min-width="160">
              <template #default="{ row }">
                <el-input v-model="row.labelI18n" type="textarea" :autosize="{ minRows: 1, maxRows: 2 }" placeholder='{"zh":"","en":"","ja":""}' size="small" />
              </template>
            </el-table-column>
            <el-table-column label="占位多语言(JSON)" min-width="160">
              <template #default="{ row }">
                <el-input v-model="row.placeholderI18n" type="textarea" :autosize="{ minRows: 1, maxRows: 2 }" placeholder='{"zh":"","en":"","ja":""}' size="small" />
              </template>
            </el-table-column>
            <el-table-column label="单位" width="80">
              <template #default="{ row }">
                <el-input
                  v-model="row.unit"
                  placeholder="单位"
                  size="small"
                  v-if="row.type === 'number'"
                />
                <span v-else>-</span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="80" align="center">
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
            <Icon icon="ep:plus" class="mr-3px" />添加字段
          </el-button>
        </div>
      </el-form-item>

      <!-- 提醒设置 -->
      <el-divider content-position="left">提醒设置</el-divider>
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="定时提醒" prop="remindEnabled">
            <el-switch v-model="formData.remindEnabled" />
          </el-form-item>
        </el-col>
        <el-col :span="8" v-if="formData.remindEnabled">
          <el-form-item label="提醒时间">
            <el-time-select
              v-model="formData.remindTime"
              :start="'06:00'"
              :step="'00:30'"
              :end="'23:30'"
              placeholder="选择时间"
            />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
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
  name: [{ required: true, message: '模板名称不能为空', trigger: 'blur' }],
  type: [{ required: true, message: '类型不能为空', trigger: 'change' }],
  status: [{ required: true, message: '状态不能为空', trigger: 'change' }],
  sort: [{ required: true, message: '排序不能为空', trigger: 'blur' }]
})
const formRef = ref()

/** 类型选项 */
const typeOptions = [
  { label: '日报', value: 1 },
  { label: '周报', value: 2 },
  { label: '月报', value: 3 },
  { label: '自主汇报', value: 4 },
  { label: '营业报告', value: 5 },
  { label: '销售业绩', value: 6 }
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
  dialogTitle.value = type === 'create' ? '新增汇报模板' : '编辑汇报模板'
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
