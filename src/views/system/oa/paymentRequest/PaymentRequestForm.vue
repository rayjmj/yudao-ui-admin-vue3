<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="600px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item :label="t('pageLabels.p3f339a6ee3')" prop="paymentType">
        <el-select v-model="formData.paymentType" :placeholder="t('pageLabels.p382f4b5559')">
          <el-option :label="t('pageLabels.p79db1bc77c')" :value="1" />
          <el-option :label="t('pageLabels.p10f14ce56c')" :value="2" />
          <el-option :label="t('pageLabels.p5f3d34a194')" :value="3" />
          <el-option :label="t('pageLabels.p1a26edf94a')" :value="4" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('pageLabels.pe3c1d683ad')" prop="payeeName">
        <el-input v-model="formData.payeeName" :placeholder="t('pageLabels.pdb8a19a596')" />
      </el-form-item>
      <el-form-item :label="t('pageLabels.p76712592bc')" prop="payeeBank">
        <el-input v-model="formData.payeeBank" :placeholder="t('pageLabels.p754c3bfa10')" />
      </el-form-item>
      <el-form-item :label="t('pageLabels.p3e5fd432c9')" prop="payeeAccount">
        <el-input v-model="formData.payeeAccount" :placeholder="t('pageLabels.p14f526076a')" />
      </el-form-item>
      <el-form-item :label="t('pageLabels.pd890d302f7')" prop="amount">
        <el-input-number v-model="formData.amount" :precision="2" :min="0" class="!w-full" />
      </el-form-item>
      <el-form-item :label="t('pageLabels.pc595b521b5')" prop="description">
        <el-input type="textarea" v-model="formData.description" :placeholder="t('pageLabels.p720573336e')" :rows="3" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">{{ t('pageLabels.pd54aeadcbe') }}</el-button>
      <el-button type="primary" @click="submitForm" :disabled="formLoading">{{ t('pageLabels.p31f9d85693') }}</el-button>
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
