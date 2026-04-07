<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="600px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item :label="t('systemOa.paymentRequest.paymentType')" prop="paymentType">
        <el-select v-model="formData.paymentType" :placeholder="t('systemOa.common.pleaseSelect')">
          <el-option v-for="opt in paymentTypeOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('systemOa.paymentRequest.payeeName')" prop="payeeName">
        <el-input v-model="formData.payeeName" :placeholder="t('systemOa.paymentRequest.placeholderPayee')" />
      </el-form-item>
      <el-form-item :label="t('systemOa.paymentRequest.payeeBank')" prop="payeeBank">
        <el-input v-model="formData.payeeBank" :placeholder="t('systemOa.paymentRequest.placeholderBank')" />
      </el-form-item>
      <el-form-item :label="t('systemOa.paymentRequest.payeeAccount')" prop="payeeAccount">
        <el-input v-model="formData.payeeAccount" :placeholder="t('systemOa.paymentRequest.placeholderAccount')" />
      </el-form-item>
      <el-form-item :label="t('systemOa.paymentRequest.amount')" prop="amount">
        <el-input-number v-model="formData.amount" :precision="2" :min="0" class="!w-full" />
      </el-form-item>
      <el-form-item :label="t('systemOa.paymentRequest.description')" prop="description">
        <el-input type="textarea" v-model="formData.description" :placeholder="t('systemOa.paymentRequest.placeholderDesc')" :rows="3" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">{{ t('systemOa.common.cancel') }}</el-button>
      <el-button type="primary" @click="submitForm" :disabled="formLoading">{{ t('systemOa.common.confirm') }}</el-button>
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
const formRules = computed(() => ({
  paymentType: [{ required: true, message: t('systemOa.paymentRequest.rulePaymentType'), trigger: 'change' }],
  payeeName: [{ required: true, message: t('systemOa.paymentRequest.rulePayee'), trigger: 'blur' }],
  amount: [{ required: true, message: t('systemOa.paymentRequest.ruleAmount'), trigger: 'blur' }]
}))
const formRef = ref()

const paymentTypeKeys = ['purchase', 'service', 'rent', 'other'] as const
const paymentTypeOptions = computed(() =>
  paymentTypeKeys.map((key, i) => ({
    value: i + 1,
    label: t(`systemOa.paymentRequest.types.${key}`)
  }))
)

const open = async (type: string, id?: number) => {
  dialogVisible.value = true; dialogTitle.value = type === 'create' ? t('systemOa.paymentRequest.titleCreate') : t('systemOa.paymentRequest.titleEdit'); formType.value = type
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
