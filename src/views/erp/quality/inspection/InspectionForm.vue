<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="850px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="检验类型" prop="inspectionType">
            <el-select v-model="formData.inspectionType" placeholder="请选择" class="!w-1/1" @change="handleTypeChange">
              <el-option label="IQC来料检验" :value="1" />
              <el-option label="OQC出货检验" :value="2" />
              <el-option label="过程检验" :value="3" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="检验模板" prop="templateId">
            <el-select v-model="formData.templateId" placeholder="请选择模板" filterable clearable class="!w-1/1" @change="handleTemplateChange">
              <el-option v-for="t in filteredTemplates" :key="t.id" :label="t.name" :value="t.id" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="产品" prop="productId">
            <el-select v-model="formData.productId" placeholder="请选择产品" filterable class="!w-1/1">
              <el-option v-for="p in productList" :key="p.id" :label="p.name" :value="p.id" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="批次" prop="batchId">
            <el-input v-model="formData.batchId" placeholder="请输入批次ID" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="送检数量" prop="quantity">
            <el-input-number v-model="formData.quantity" :min="1" class="!w-1/1" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="抽检数量" prop="sampleQuantity">
            <el-input-number v-model="formData.sampleQuantity" :min="1" class="!w-1/1" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="检验日期" prop="inspectionDate">
            <el-date-picker v-model="formData.inspectionDate" type="date" placeholder="选择日期" class="!w-1/1" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="检验结果" prop="result">
            <el-select v-model="formData.result" placeholder="请选择" class="!w-1/1">
              <el-option label="待检" :value="0" />
              <el-option label="合格" :value="1" />
              <el-option label="不合格" :value="2" />
              <el-option label="让步接收" :value="3" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="备注" prop="remark">
            <el-input v-model="formData.remark" placeholder="请输入备注" />
          </el-form-item>
        </el-col>
      </el-row>
      <!-- 检验明细 -->
      <el-divider content-position="left">检验明细</el-divider>
      <el-table :data="formData.items" border>
        <el-table-column label="序号" type="index" width="60" align="center" />
        <el-table-column label="检验项" min-width="150">
          <template #default="{ row }">{{ row.itemName || '-' }}</template>
        </el-table-column>
        <el-table-column label="检验标准" min-width="150">
          <template #default="{ row }">{{ row.standard || '-' }}</template>
        </el-table-column>
        <el-table-column label="实测值" min-width="130">
          <template #default="{ row }">
            <el-input v-model="row.actualValue" placeholder="请输入" />
          </template>
        </el-table-column>
        <el-table-column label="结果" width="120" align="center">
          <template #default="{ row }">
            <el-select v-model="row.result" placeholder="请选择" size="small">
              <el-option label="合格" :value="0" />
              <el-option label="不合格" :value="1" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column label="备注" min-width="120">
          <template #default="{ row }">
            <el-input v-model="row.remark" placeholder="请输入" />
          </template>
        </el-table-column>
      </el-table>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { QualityInspectionApi, QualityInspectionVO } from '@/api/erp/quality/inspection'
import { QualityTemplateApi, QualityTemplateVO } from '@/api/erp/quality/template'
import { ProductApi } from '@/api/erp/product'

defineOptions({ name: 'QualityInspectionForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({
  id: undefined, inspectionType: undefined, templateId: undefined, bizType: undefined,
  bizId: undefined, batchId: undefined, productId: undefined, quantity: undefined,
  sampleQuantity: undefined, inspectorId: undefined, inspectionDate: undefined,
  result: 0, remark: undefined, items: [] as any[]
})
const formRules = reactive({
  inspectionType: [{ required: true, message: '检验类型不能为空', trigger: 'change' }],
  productId: [{ required: true, message: '产品不能为空', trigger: 'change' }],
  quantity: [{ required: true, message: '送检数量不能为空', trigger: 'blur' }],
  inspectionDate: [{ required: true, message: '检验日期不能为空', trigger: 'change' }]
})
const formRef = ref()
const productList = ref<any[]>([])
const templateList = ref<QualityTemplateVO[]>([])
const filteredTemplates = computed(() => {
  if (!formData.value.inspectionType) return templateList.value
  return templateList.value.filter(t => t.inspectionType === formData.value.inspectionType)
})

const handleTypeChange = () => { formData.value.templateId = undefined; formData.value.items = [] }
const handleTemplateChange = async (templateId: number) => {
  if (!templateId) { formData.value.items = []; return }
  const template = await QualityTemplateApi.get(templateId)
  if (template && template.items) {
    formData.value.items = template.items.map((item: any) => ({
      templateItemId: item.id, itemName: item.itemName, standard: item.standard,
      actualValue: '', result: undefined, remark: ''
    }))
  }
}

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  productList.value = await ProductApi.getProductSimpleList()
  try {
    const tplData = await QualityTemplateApi.getPage({ pageNo: 1, pageSize: 100, status: 0 })
    templateList.value = tplData.list
  } catch { templateList.value = [] }
  if (id) {
    formLoading.value = true
    try { formData.value = await QualityInspectionApi.get(id) } finally { formLoading.value = false }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = formData.value as unknown as QualityInspectionVO
    if (formType.value === 'create') {
      await QualityInspectionApi.create(data)
      message.success(t('common.createSuccess'))
    } else {
      await QualityInspectionApi.update(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = {
    id: undefined, inspectionType: undefined, templateId: undefined, bizType: undefined,
    bizId: undefined, batchId: undefined, productId: undefined, quantity: undefined,
    sampleQuantity: undefined, inspectorId: undefined, inspectionDate: undefined,
    result: 0, remark: undefined, items: []
  }
  formRef.value?.resetFields()
}
</script>
