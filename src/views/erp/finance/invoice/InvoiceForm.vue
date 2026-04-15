<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="700px">
    <!-- OCR 票据识别 -->
    <OcrUpload
      v-if="formType !== 'detail'"
      accept=".jpg,.jpeg,.png,.pdf"
      :parse-api="InvoiceOcrApi.parseFile"
      :tip="t('ocr.invoiceTip')"
      @parsed="handleOcrResult"
    />
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
      :disabled="formType === 'detail'"
    >
      <el-form-item :label="t('erp.invoice.invoiceType')" prop="invoiceType">
        <el-select v-model="formData.invoiceType" :placeholder="t('erp.invoice.invoiceTypePlaceholder')">
          <el-option :label="t('erp.invoice.typeSales')" :value="1" />
          <el-option :label="t('erp.invoice.typePurchase')" :value="2" />
          <el-option :label="t('erp.invoice.typeExpense')" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('erp.invoice.invoiceNumber')" prop="invoiceNumber">
        <el-input v-model="formData.invoiceNumber" :placeholder="t('erp.invoice.invoiceNumberPlaceholder')" />
      </el-form-item>
      <el-form-item :label="t('erp.invoice.invoiceCode')" prop="invoiceCode">
        <el-input v-model="formData.invoiceCode" :placeholder="t('erp.invoice.invoiceCodePlaceholder')" />
      </el-form-item>
      <el-form-item :label="t('erp.invoice.invoiceDate')" prop="invoiceDate">
        <el-date-picker v-model="formData.invoiceDate" type="date" value-format="YYYY-MM-DD" :placeholder="t('erp.invoice.invoiceDatePlaceholder')" />
      </el-form-item>
      <el-form-item :label="t('erp.invoice.buyerName')" prop="buyerName">
        <el-input v-model="formData.buyerName" :placeholder="t('erp.invoice.buyerNamePlaceholder')" />
      </el-form-item>
      <el-form-item :label="t('erp.invoice.buyerTaxNo')" prop="buyerTaxNo">
        <el-input v-model="formData.buyerTaxNo" :placeholder="t('erp.invoice.buyerTaxNoPlaceholder')" />
      </el-form-item>
      <el-form-item :label="t('erp.invoice.sellerName')" prop="sellerName">
        <el-input v-model="formData.sellerName" :placeholder="t('erp.invoice.sellerNamePlaceholder')" />
      </el-form-item>
      <el-form-item :label="t('erp.invoice.sellerTaxNo')" prop="sellerTaxNo">
        <el-input v-model="formData.sellerTaxNo" :placeholder="t('erp.invoice.sellerTaxNoPlaceholder')" />
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item :label="t('erp.invoice.taxExclusiveAmount')" prop="taxExclusiveAmount">
            <el-input-number v-model="formData.taxExclusiveAmount" :precision="2" :min="0" @change="calcTotal" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="t('erp.invoice.taxRate')" prop="taxRate">
            <el-input-number v-model="formData.taxRate" :precision="2" :min="0" :max="100" @change="calcTotal" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="t('erp.invoice.totalAmount')">
            <el-input-number v-model="formData.totalAmount" :precision="2" disabled />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item :label="t('common.remark')" prop="remark">
        <el-input v-model="formData.remark" type="textarea" :placeholder="t('common.inputText')" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">{{ t('erp.invoice.cancel') }}</el-button>
      <el-button type="primary" @click="submitForm" :disabled="formLoading" v-if="formType !== 'detail'">{{ t('erp.invoice.confirm') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { InvoiceApi, InvoiceVO } from '@/api/erp/finance/invoice'
import { InvoiceOcrApi, InvoiceOcrResultVO } from '@/api/erp/finance/invoice/ocr'
import OcrUpload from '@/components/OcrUpload/index.vue'

defineOptions({ name: 'InvoiceForm' })

const message = useMessage()
const { t } = useI18n()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<Partial<InvoiceVO>>({})
const formRules = reactive({
  invoiceType: [{ required: true, message: t('erp.invoice.form.invoiceTypeRequired'), trigger: 'change' }],
  invoiceNumber: [{ required: true, message: t('erp.invoice.form.invoiceNumberRequired'), trigger: 'blur' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  formType.value = type
  dialogTitle.value = type === 'create' ? t('erp.invoice.createTitle') : type === 'update' ? t('erp.invoice.editTitle') : t('erp.invoice.detailTitle')
  resetForm()
  if (id) {
    formLoading.value = true
    try { formData.value = await InvoiceApi.getInvoice(id) } finally { formLoading.value = false }
  }
}
defineExpose({ open })

const calcTotal = () => {
  const amount = formData.value.taxExclusiveAmount || 0
  const rate = formData.value.taxRate || 0
  formData.value.taxAmount = Number((amount * rate / 100).toFixed(2))
  formData.value.totalAmount = Number((amount + formData.value.taxAmount).toFixed(2))
}

const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = formData.value as InvoiceVO
    if (formType.value === 'create') { await InvoiceApi.createInvoice(data); message.success(t('common.createSuccess')) } else { await InvoiceApi.updateInvoice(data); message.success(t('common.updateSuccess')) }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

/** OCR 识别结果回填表单（复用简历解析的回填逻辑） */
const handleOcrResult = (result: InvoiceOcrResultVO) => {
  if (!result) return
  // Iterate result keys and backfill into form, skip meta fields
  Object.keys(result).forEach((key) => {
    if (result[key as keyof InvoiceOcrResultVO] != null && key !== 'confidence' && key !== 'rawItems') {
      ;(formData.value as any)[key] = result[key as keyof InvoiceOcrResultVO]
    }
  })
  // Recalculate total after OCR backfill
  calcTotal()
}

const resetForm = () => { formData.value = {} }
const emit = defineEmits(['success'])
</script>
