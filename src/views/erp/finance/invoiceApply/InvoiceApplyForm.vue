<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="600px">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
      :disabled="formType === 'detail'"
    >
      <el-form-item :label="t('erp.invoiceApply.applyType')" prop="applyType">
        <el-select v-model="formData.applyType" :placeholder="t('erp.invoiceApply.applyTypePlaceholder')">
          <el-option :label="t('erp.invoiceApply.typeSalesInvoice')" :value="1" />
          <el-option :label="t('erp.invoiceApply.typeInputCertification')" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('erp.invoiceApply.invoiceTitle')" prop="invoiceTitle">
        <el-input v-model="formData.invoiceTitle" :placeholder="t('erp.invoiceApply.invoiceTitlePlaceholder')" />
      </el-form-item>
      <el-form-item :label="t('erp.invoiceApply.taxNo')" prop="taxNo">
        <el-input v-model="formData.taxNo" :placeholder="t('erp.invoiceApply.taxNoPlaceholder')" />
      </el-form-item>
      <el-form-item :label="t('erp.invoiceApply.applyAmount')" prop="applyAmount">
        <el-input-number v-model="formData.applyAmount" :precision="2" :min="0" />
      </el-form-item>
      <el-form-item :label="t('erp.invoiceApply.applyDate')" prop="applyDate">
        <el-date-picker v-model="formData.applyDate" type="date" value-format="YYYY-MM-DD" :placeholder="t('erp.invoiceApply.applyDatePlaceholder')" />
      </el-form-item>
      <el-form-item :label="t('common.remark')" prop="remark">
        <el-input v-model="formData.remark" type="textarea" :placeholder="t('common.inputText')" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">{{ t('erp.invoiceApply.cancel') }}</el-button>
      <el-button type="primary" @click="submitForm" :disabled="formLoading" v-if="formType !== 'detail'">{{ t('erp.invoiceApply.confirm') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { InvoiceApplyApi, InvoiceApplyVO } from '@/api/erp/finance/invoiceApply'

defineOptions({ name: 'InvoiceApplyForm' })

const message = useMessage()
const { t } = useI18n()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<Partial<InvoiceApplyVO>>({})
const formRules = reactive({
  applyType: [{ required: true, message: t('erp.invoiceApply.form.applyTypeRequired'), trigger: 'change' }],
  invoiceTitle: [{ required: true, message: t('erp.invoiceApply.form.invoiceTitleRequired'), trigger: 'blur' }],
  applyAmount: [{ required: true, message: t('erp.invoiceApply.form.applyAmountRequired'), trigger: 'blur' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  formType.value = type
  dialogTitle.value = type === 'create' ? t('erp.invoiceApply.createTitle') : type === 'update' ? t('erp.invoiceApply.editTitle') : t('erp.invoiceApply.detailTitle')
  resetForm()
  if (id) {
    formLoading.value = true
    try { formData.value = await InvoiceApplyApi.getApply(id) } finally { formLoading.value = false }
  }
}
defineExpose({ open })

const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = formData.value as InvoiceApplyVO
    if (formType.value === 'create') { await InvoiceApplyApi.createApply(data); message.success(t('common.createSuccess')) } else { await InvoiceApplyApi.updateApply(data); message.success(t('common.updateSuccess')) }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => { formData.value = {} }
const emit = defineEmits(['success'])
</script>
