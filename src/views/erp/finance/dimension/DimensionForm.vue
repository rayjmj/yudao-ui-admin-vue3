<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="500">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="80px" v-loading="formLoading">
      <el-form-item :label="t('erp.ui.finance.dimension.dimension.weiDuMingCheng')" prop="name">
        <el-input v-model="formData.name" :placeholder="t('erp.ui.finance.dimension.dimension.ruXiangMuBuMenChanPinXian')" />
      </el-form-item>
      <el-form-item :label="t('erp.ui.finance.dimension.dimension.weiDuBianMa')" prop="code">
        <el-input v-model="formData.code" :placeholder="t('erp.ui.finance.dimension.dimension.projectDepartment')" />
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
const formData = ref({
  id: undefined as any, name: '', code: '', status: 0
})
const formRules = reactive({
  name: [{ required: true, message: '请输入维度名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入维度编码', trigger: 'blur' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '新增会计维度' : '编辑会计维度'
  formType.value = type
  resetForm()
  if (id) {
    formLoading.value = true
    try { formData.value = await AccountingDimensionApi.getDimension(id) } finally { formLoading.value = false }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])

const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    if (formType.value === 'create') {
      await AccountingDimensionApi.createDimension(formData.value as any)
      message.success(t('common.createSuccess'))
    } else {
      await AccountingDimensionApi.updateDimension(formData.value as any)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = { id: undefined, name: '', code: '', status: 0 }
  formRef.value?.resetFields()
}
</script>
