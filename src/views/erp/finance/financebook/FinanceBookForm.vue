<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="500">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="80px" v-loading="formLoading">
      <el-form-item :label="t('erp.ui.finance.financebook.financeBook.zhangBuMingCheng')" prop="name">
        <el-input v-model="formData.name" :placeholder="t('erp.ui.finance.financebook.financeBook.ruFaDingZhangBuGuanLiZhangBu')" />
      </el-form-item>
      <el-form-item :label="t('erp.ui.finance.financebook.financeBook.miaoShu')" prop="description">
        <el-input v-model="formData.description" type="textarea" :rows="3" :placeholder="t('erp.ui.finance.financebook.financeBook.qingShuRuZhangBuMiaoShu')" />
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
import { FinanceBookApi } from '@/api/erp/finance/financebook'

const { t } = useI18n()
const message = useMessage()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({
  id: undefined as any, name: '', description: '', status: 0
})
const formRules = reactive({
  name: [{ required: true, message: '请输入账簿名称', trigger: 'blur' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '新增账簿' : '编辑账簿'
  formType.value = type
  resetForm()
  if (id) {
    formLoading.value = true
    try { formData.value = await FinanceBookApi.getFinanceBook(id) } finally { formLoading.value = false }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])

const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    if (formType.value === 'create') {
      await FinanceBookApi.createFinanceBook(formData.value as any)
      message.success(t('common.createSuccess'))
    } else {
      await FinanceBookApi.updateFinanceBook(formData.value as any)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = { id: undefined, name: '', description: '', status: 0 }
  formRef.value?.resetFields()
}
</script>
