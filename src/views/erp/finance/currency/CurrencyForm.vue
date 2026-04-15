<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="500">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item :label="t('erp.ui.finance.currency.currency.yuanBiZhong')" prop="fromCurrency">
        <el-input v-model="formData.fromCurrency" :placeholder="t('erp.ui.finance.currency.currency.uSDEURJPY')" />
      </el-form-item>
      <el-form-item :label="t('erp.ui.finance.currency.currency.muBiaoBiZhong')" prop="toCurrency">
        <el-input v-model="formData.toCurrency" :placeholder="t('erp.ui.finance.currency.currency.cNY')" />
      </el-form-item>
      <el-form-item :label="t('erp.ui.finance.currency.currency.huiL')" prop="exchangeRate">
        <el-input-number
          v-model="formData.exchangeRate"
          :min="0"
          :precision="6"
          :controls="false"
          class="!w-full"
          :placeholder="t('erp.ui.finance.currency.currency.qingShuRuHuiL')"
        />
      </el-form-item>
      <el-form-item :label="t('crm.ui.dealer.pricePolicy.pricePolicy.shengXiaoRiQi')" prop="effectiveDate">
        <el-date-picker
          v-model="formData.effectiveDate"
          type="date"
          value-format="YYYY-MM-DD"
          :placeholder="t('erp.ui.finance.currency.currency.qingXuanZeShengXiaoRiQi')"
          class="!w-full"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">{{ t('common.ok') }}</el-button>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { CurrencyExchangeApi } from '@/api/erp/finance/currency'

const { t } = useI18n()
const message = useMessage()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({
  id: undefined as any,
  fromCurrency: '',
  toCurrency: 'CNY',
  exchangeRate: undefined as any,
  effectiveDate: undefined as any
})
const formRules = reactive({
  fromCurrency: [{ required: true, message: '请输入源币种', trigger: 'blur' }],
  toCurrency: [{ required: true, message: '请输入目标币种', trigger: 'blur' }],
  exchangeRate: [{ required: true, message: '请输入汇率', trigger: 'blur' }],
  effectiveDate: [{ required: true, message: '请选择生效日期', trigger: 'change' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '新增汇率' : '编辑汇率'
  formType.value = type
  resetForm()
  if (id) {
    formLoading.value = true
    try {
      formData.value = await CurrencyExchangeApi.getCurrencyExchange(id)
    } finally { formLoading.value = false }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])

const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    if (formType.value === 'create') {
      await CurrencyExchangeApi.createCurrencyExchange(formData.value as any)
      message.success(t('common.createSuccess'))
    } else {
      await CurrencyExchangeApi.updateCurrencyExchange(formData.value as any)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = { id: undefined, fromCurrency: '', toCurrency: 'CNY', exchangeRate: undefined, effectiveDate: undefined }
  formRef.value?.resetFields()
}
</script>
