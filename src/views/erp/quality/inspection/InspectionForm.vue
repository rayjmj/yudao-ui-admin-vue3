<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="850px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('erp.quality.inspection.inspectionType')" prop="inspectionType">
            <el-select v-model="formData.inspectionType" :placeholder="t('common.selectText')" class="!w-1/1" @change="handleTypeChange">
              <el-option :label="t('erp.quality.inspection.typeIQC')" :value="1" />
              <el-option :label="t('erp.quality.inspection.typeOQC')" :value="2" />
              <el-option :label="t('erp.quality.inspection.typeProcess')" :value="3" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('erp.quality.inspection.template')" prop="templateId">
            <el-select v-model="formData.templateId" :placeholder="t('erp.quality.inspection.templatePlaceholder')" filterable clearable class="!w-1/1" @change="handleTemplateChange">
              <el-option v-for="tpl in filteredTemplates" :key="tpl.id" :label="tpl.name" :value="tpl.id" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('erp.quality.inspection.product')" prop="productId">
            <GenericRemoteIdSelect
              v-model="formData.productId"
              class="!w-1/1"
              :placeholder="t('erp.quality.inspection.productPlaceholder')"
              :build-params="(kw) => ({ name: kw || undefined })"
              :load-page="ProductApi.getProductPage"
              :load-one="ProductApi.getProduct"
              :label-formatter="(p) => (p.barCode ? `${p.name}（${p.barCode}）` : p.name)"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('erp.quality.inspection.batch')" prop="batchId">
            <GenericRemoteIdSelect
              v-model="formData.batchId"
              class="!w-1/1"
              :placeholder="t('erp.quality.inspection.batchPlaceholder')"
              :build-params="(kw) => ({ batchNo: kw || undefined, productId: formData.productId || undefined })"
              :load-page="ProductBatchApi.getProductBatchPage"
              :load-one="ProductBatchApi.getProductBatch"
              :label-formatter="(b) => (b.batchNo ? (b.productName ? `${b.batchNo}（${b.productName}）` : b.batchNo) : `#${b.id}`)"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item :label="t('erp.quality.inspection.quantity')" prop="quantity">
            <el-input-number v-model="formData.quantity" :min="1" class="!w-1/1" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="t('erp.quality.inspection.sampleQuantity')" prop="sampleQuantity">
            <el-input-number v-model="formData.sampleQuantity" :min="1" class="!w-1/1" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="t('erp.quality.inspection.inspectionDate')" prop="inspectionDate">
            <el-date-picker v-model="formData.inspectionDate" type="date" :placeholder="t('erp.quality.inspection.inspectionDatePlaceholder')" class="!w-1/1" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('erp.quality.inspection.result')" prop="result">
            <el-select v-model="formData.result" :placeholder="t('common.selectText')" class="!w-1/1">
              <el-option :label="t('erp.quality.inspection.resultPending')" :value="0" />
              <el-option :label="t('erp.quality.inspection.resultPass')" :value="1" />
              <el-option :label="t('erp.quality.inspection.resultFail')" :value="2" />
              <el-option :label="t('erp.quality.inspection.resultConcession')" :value="3" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('common.remark')" prop="remark">
            <el-input v-model="formData.remark" :placeholder="t('common.inputText')" />
          </el-form-item>
        </el-col>
      </el-row>
      <!-- 检验明细 -->
      <el-divider content-position="left">{{ t('erp.quality.inspection.inspectionDetail') }}</el-divider>
      <el-table :data="formData.items" border table-layout="auto">
        <el-table-column :label="t('common.index')" type="index" min-width="60" align="center" />
        <el-table-column :label="t('erp.quality.inspection.item')" min-width="150">
          <template #default="{ row }">{{ row.itemName || '-' }}</template>
        </el-table-column>
        <el-table-column :label="t('erp.quality.template.standard')" min-width="150">
          <template #default="{ row }">{{ row.standard || '-' }}</template>
        </el-table-column>
        <el-table-column :label="t('erp.quality.inspection.actualValue')" min-width="130">
          <template #default="{ row }">
            <el-input v-model="row.actualValue" :placeholder="t('common.inputText')" />
          </template>
        </el-table-column>
        <el-table-column :label="t('erp.quality.inspection.itemResult')" min-width="120" align="center">
          <template #default="{ row }">
            <el-select v-model="row.result" :placeholder="t('common.selectText')" size="small">
              <el-option :label="t('erp.quality.inspection.itemPass')" :value="0" />
              <el-option :label="t('erp.quality.inspection.itemFail')" :value="1" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column :label="t('common.remark')" min-width="120">
          <template #default="{ row }">
            <el-input v-model="row.remark" :placeholder="t('common.inputText')" />
          </template>
        </el-table-column>
      </el-table>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">{{ t('erp.quality.inspection.confirm') }}</el-button>
      <el-button @click="dialogVisible = false">{{ t('erp.quality.inspection.cancel') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { QualityInspectionApi, QualityInspectionVO } from '@/api/erp/quality/inspection'
import { QualityTemplateApi, QualityTemplateVO } from '@/api/erp/quality/template'
import { ProductApi } from '@/api/erp/product/product'
import { ProductBatchApi } from '@/api/erp/stock/batch'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'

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
  inspectionType: [{ required: true, message: t('erp.quality.inspection.form.inspectionTypeRequired'), trigger: 'change' }],
  productId: [{ required: true, message: t('erp.quality.inspection.form.productRequired'), trigger: 'change' }],
  quantity: [{ required: true, message: t('erp.quality.inspection.form.quantityRequired'), trigger: 'blur' }],
  inspectionDate: [{ required: true, message: t('erp.quality.inspection.form.inspectionDateRequired'), trigger: 'change' }]
})
const formRef = ref()
const templateList = ref<QualityTemplateVO[]>([])

watch(
  () => formData.value.productId,
  () => {
    formData.value.batchId = undefined
  }
)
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
