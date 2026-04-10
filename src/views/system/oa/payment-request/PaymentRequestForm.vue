<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="680px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="120px" v-loading="formLoading">
      <el-form-item :label="t('systemOa.payment.paymentType')" prop="paymentType">
        <el-select v-model="formData.paymentType" :placeholder="t('systemOa.common.pleaseSelect')" class="!w-full">
          <el-option v-for="opt in paymentTypeOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('systemOa.payment.payeeName')" prop="payeeName">
        <el-input v-model="formData.payeeName" :placeholder="t('systemOa.payment.placeholderPayee')" />
      </el-form-item>
      <el-form-item :label="t('systemOa.payment.payeeBank')" prop="payeeBank">
        <el-input v-model="formData.payeeBank" :placeholder="t('systemOa.payment.placeholderBank')" />
      </el-form-item>
      <el-form-item :label="t('systemOa.payment.payeeAccount')" prop="payeeAccount">
        <el-input v-model="formData.payeeAccount" :placeholder="t('systemOa.payment.placeholderAccount')" />
      </el-form-item>
      <el-form-item :label="t('systemOa.payment.amount')" prop="amount">
        <el-input-number v-model="formData.amount" :min="0" :precision="2" class="!w-full" />
      </el-form-item>
      <el-form-item :label="t('systemOa.payment.contractNo')" prop="contractNo">
        <el-input v-model="formData.contractNo" :placeholder="t('systemOa.payment.placeholderContract')" />
      </el-form-item>
      <el-form-item :label="t('systemOa.payment.invoiceReceived')" prop="invoiceReceived">
        <el-switch v-model="formData.invoiceReceived" />
      </el-form-item>
      <el-form-item :label="t('systemOa.payment.expectedDate')" prop="expectedDate">
        <el-date-picker
          v-model="formData.expectedDate"
          type="date"
          value-format="YYYY-MM-DD"
          :placeholder="t('systemOa.payment.selectDate')"
          class="!w-full"
        />
      </el-form-item>
      <el-form-item :label="t('systemOa.payment.description')" prop="description">
        <el-input v-model="formData.description" type="textarea" :rows="3" :placeholder="t('systemOa.payment.placeholderDesc')" />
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
  paymentType: [{ required: true, message: t('systemOa.payment.rulePaymentType'), trigger: 'change' }],
  payeeName: [{ required: true, message: t('systemOa.payment.rulePayee'), trigger: 'blur' }],
  amount: [{ required: true, message: t('systemOa.payment.ruleAmount'), trigger: 'blur' }],
  description: [{ required: true, message: t('systemOa.payment.ruleDesc'), trigger: 'blur' }]
}))
const formRef = ref()

const paymentTypeKeys = ['goods', 'fee', 'project', 'other'] as const
const paymentTypeOptions = computed(() =>
  paymentTypeKeys.map((key, i) => ({
    value: i + 1,
    label: t(`systemOa.payment.types.${key}`)
  }))
)

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value =
    type === 'create' ? t('systemOa.payment.titleCreate') : t('systemOa.payment.titleEdit')
  formType.value = type
  formData.value = { invoiceReceived: false, amount: undefined, paymentType: undefined }
  if (id) {
    formLoading.value = true
    try {
      formData.value = await PaymentRequestApi.get(id)
    } finally {
      formLoading.value = false
    }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    if (formType.value === 'create') {
      await PaymentRequestApi.create(formData.value as PaymentRequestVO)
      message.success(t('common.createSuccess'))
    } else {
      await PaymentRequestApi.update(formData.value as PaymentRequestVO)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}
</script>
