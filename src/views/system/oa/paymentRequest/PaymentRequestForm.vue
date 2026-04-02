<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="600px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item label="付款类型" prop="paymentType">
        <el-select v-model="formData.paymentType" placeholder="请选择">
          <el-option label="采购款" :value="1" />
          <el-option label="服务费" :value="2" />
          <el-option label="租金" :value="3" />
          <el-option label="其他" :value="4" />
        </el-select>
      </el-form-item>
      <el-form-item label="收款方" prop="payeeName">
        <el-input v-model="formData.payeeName" placeholder="请输入收款方名称" />
      </el-form-item>
      <el-form-item label="收款银行" prop="payeeBank">
        <el-input v-model="formData.payeeBank" placeholder="请输入收款银行" />
      </el-form-item>
      <el-form-item label="收款账号" prop="payeeAccount">
        <el-input v-model="formData.payeeAccount" placeholder="请输入收款账号" />
      </el-form-item>
      <el-form-item label="付款金额" prop="amount">
        <el-input-number v-model="formData.amount" :precision="2" :min="0" class="!w-full" />
      </el-form-item>
      <el-form-item label="付款事由" prop="description">
        <el-input type="textarea" v-model="formData.description" placeholder="请输入付款事由" :rows="3" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">取 消</el-button>
      <el-button type="primary" @click="submitForm" :disabled="formLoading">确 定</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { PaymentRequestApi, PaymentRequestVO } from '@/api/system/oa/paymentRequest'
defineOptions({ name: 'PaymentRequestForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<Partial<PaymentRequestVO>>({})
const formRules = reactive({
  paymentType: [{ required: true, message: '付款类型不能为空', trigger: 'change' }],
  payeeName: [{ required: true, message: '收款方不能为空', trigger: 'blur' }],
  amount: [{ required: true, message: '付款金额不能为空', trigger: 'blur' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true; dialogTitle.value = type === 'create' ? '新增付款申请' : '编辑付款申请'; formType.value = type
  formData.value = { amount: 0, status: 0 }
  if (id) { formLoading.value = true; try { formData.value = await PaymentRequestApi.get(id) } finally { formLoading.value = false } }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate(); formLoading.value = true
  try {
    if (formType.value === 'create') { await PaymentRequestApi.create(formData.value as PaymentRequestVO); message.success(t('common.createSuccess')) }
    else { await PaymentRequestApi.update(formData.value as PaymentRequestVO); message.success(t('common.updateSuccess')) }
    dialogVisible.value = false; emit('success')
  } finally { formLoading.value = false }
}
</script>
