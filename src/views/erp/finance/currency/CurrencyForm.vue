<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="500">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item label="源币种" prop="fromCurrency">
        <el-input v-model="formData.fromCurrency" placeholder="如 USD、EUR、JPY" />
      </el-form-item>
      <el-form-item label="目标币种" prop="toCurrency">
        <el-input v-model="formData.toCurrency" placeholder="如 CNY" />
      </el-form-item>
      <el-form-item label="汇率" prop="exchangeRate">
        <el-input-number v-model="formData.exchangeRate" :min="0" :precision="6" :controls="false" class="!w-full"
          placeholder="请输入汇率" />
      </el-form-item>
      <el-form-item label="生效日期" prop="effectiveDate">
        <el-date-picker v-model="formData.effectiveDate" type="date" value-format="YYYY-MM-DD"
          placeholder="请选择生效日期" class="!w-full" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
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
