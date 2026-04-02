<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="600px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading"
             :disabled="formType === 'detail'">
      <el-form-item label="申请类型" prop="applyType">
        <el-select v-model="formData.applyType" placeholder="请选择申请类型">
          <el-option label="销项开票" :value="1" />
          <el-option label="进项认证" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item label="发票抬头" prop="invoiceTitle">
        <el-input v-model="formData.invoiceTitle" placeholder="请输入发票抬头" />
      </el-form-item>
      <el-form-item label="税号" prop="taxNo">
        <el-input v-model="formData.taxNo" placeholder="请输入税号" />
      </el-form-item>
      <el-form-item label="申请金额" prop="applyAmount">
        <el-input-number v-model="formData.applyAmount" :precision="2" :min="0" />
      </el-form-item>
      <el-form-item label="申请日期" prop="applyDate">
        <el-date-picker v-model="formData.applyDate" type="date" value-format="YYYY-MM-DD" placeholder="选择日期" />
      </el-form-item>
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
  applyType: [{ required: true, message: '请选择申请类型', trigger: 'change' }],
  invoiceTitle: [{ required: true, message: '请输入发票抬头', trigger: 'blur' }],
  applyAmount: [{ required: true, message: '请输入申请金额', trigger: 'blur' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  formType.value = type
  dialogTitle.value = type === 'create' ? '新增开票申请' : type === 'update' ? '编辑开票申请' : '开票申请详情'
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
    if (formType.value === 'create') { await InvoiceApplyApi.createApply(data) } else { await InvoiceApplyApi.updateApply(data) }
    message.success(t('common.operationSuccess'))
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => { formData.value = {} }
const emit = defineEmits(['success'])
</script>
