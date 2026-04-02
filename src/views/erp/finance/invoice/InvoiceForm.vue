<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="700px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading"
             :disabled="formType === 'detail'">
      <el-form-item label="发票类型" prop="invoiceType">
        <el-select v-model="formData.invoiceType" placeholder="请选择发票类型">
          <el-option label="销售发票" :value="1" />
          <el-option label="采购发票" :value="2" />
          <el-option label="费用发票" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item label="发票号码" prop="invoiceNumber">
        <el-input v-model="formData.invoiceNumber" placeholder="请输入发票号码" />
      </el-form-item>
      <el-form-item label="发票代码" prop="invoiceCode">
        <el-input v-model="formData.invoiceCode" placeholder="请输入发票代码" />
      </el-form-item>
      <el-form-item label="开票日期" prop="invoiceDate">
        <el-date-picker v-model="formData.invoiceDate" type="date" value-format="YYYY-MM-DD" placeholder="选择开票日期" />
      </el-form-item>
      <el-form-item label="购方名称" prop="buyerName">
        <el-input v-model="formData.buyerName" placeholder="请输入购方名称" />
      </el-form-item>
      <el-form-item label="购方税号" prop="buyerTaxNo">
        <el-input v-model="formData.buyerTaxNo" placeholder="请输入购方税号" />
      </el-form-item>
      <el-form-item label="销方名称" prop="sellerName">
        <el-input v-model="formData.sellerName" placeholder="请输入销方名称" />
      </el-form-item>
      <el-form-item label="销方税号" prop="sellerTaxNo">
        <el-input v-model="formData.sellerTaxNo" placeholder="请输入销方税号" />
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="不含税金额" prop="taxExclusiveAmount">
            <el-input-number v-model="formData.taxExclusiveAmount" :precision="2" :min="0" @change="calcTotal" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="税率(%)" prop="taxRate">
            <el-input-number v-model="formData.taxRate" :precision="2" :min="0" :max="100" @change="calcTotal" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="价税合计">
            <el-input-number v-model="formData.totalAmount" :precision="2" disabled />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="备注" prop="remark">
        <el-input v-model="formData.remark" type="textarea" placeholder="请输入备注" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">取 消</el-button>
      <el-button type="primary" @click="submitForm" :disabled="formLoading" v-if="formType !== 'detail'">确 定</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { InvoiceApi, InvoiceVO } from '@/api/erp/finance/invoice'

defineOptions({ name: 'InvoiceForm' })

const message = useMessage()
const { t } = useI18n()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<Partial<InvoiceVO>>({})
const formRules = reactive({
  invoiceType: [{ required: true, message: '请选择发票类型', trigger: 'change' }],
  invoiceNumber: [{ required: true, message: '请输入发票号码', trigger: 'blur' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  formType.value = type
  dialogTitle.value = type === 'create' ? '新增发票' : type === 'update' ? '编辑发票' : '发票详情'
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
    if (formType.value === 'create') { await InvoiceApi.createInvoice(data) } else { await InvoiceApi.updateInvoice(data) }
    message.success(t('common.operationSuccess'))
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => { formData.value = {} }
const emit = defineEmits(['success'])
</script>
