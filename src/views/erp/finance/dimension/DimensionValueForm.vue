<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="500">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="80px" v-loading="formLoading">
      <el-form-item :label="t('erp.ui.finance.dimension.dimensionValue.zhiMingCheng')" prop="value">
        <el-input v-model="formData.value" :placeholder="t('erp.ui.finance.dimension.dimensionValue.qingShuRuZhiMingCheng')" />
      </el-form-item>
      <el-form-item :label="t('erp.ui.finance.dimension.dimensionValue.zhiBianMa')" prop="code">
        <el-input v-model="formData.code" :placeholder="t('erp.ui.finance.dimension.dimensionValue.qingShuRuZhiBianMa')" />
      </el-form-item>
      <el-form-item :label="t('common.status')" prop="status">
        <el-select v-model="formData.status" class="!w-full">
          <el-option :label="t('crm.ui.incentive.commissionRule.list.qiYong')" :value="0" />
          <el-option :label="t('erp.ui.finance.dimension.dimension.tingYong')" :value="1" />
        </el-select>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">{{ t('common.ok') }}</el-button>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { AccountingDimensionApi } from '@/api/erp/finance/dimension'

const { t } = useI18n()
const message = useMessage()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const currentDimensionId = ref<number>()
const formData = ref({
  id: undefined as any, dimensionId: undefined as any, value: '', code: '', status: 0
})
const formRules = reactive({
  value: [{ required: true, message: '请输入值名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入值编码', trigger: 'blur' }]
})
const formRef = ref()

const open = async (type: string, dimensionId: number, row?: any) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '新增维度值' : '编辑维度值'
  formType.value = type
  currentDimensionId.value = dimensionId
  resetForm()
  if (type === 'update' && row) {
    formData.value = { ...row }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])

const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    formData.value.dimensionId = currentDimensionId.value
    if (formType.value === 'create') {
      await AccountingDimensionApi.createDimensionValue(formData.value as any)
      message.success(t('common.createSuccess'))
    } else {
      await AccountingDimensionApi.updateDimensionValue(formData.value as any)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = { id: undefined, dimensionId: undefined, value: '', code: '', status: 0 }
  formRef.value?.resetFields()
}
</script>
